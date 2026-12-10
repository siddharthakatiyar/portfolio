"use client";

import { startTransition, useEffect, useId, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import type { Command } from "./commands";

const loadShell = () => import("./shell-panel").then((mod) => mod.ShellPanel);
const ShellPanel = dynamic(loadShell);

type Tone = "ok" | "error" | "info";
interface Echo {
  input: string;
  output: string;
  tone: Tone;
}

function namesOf(command: Command) {
  return [command.name, ...(command.aliases ?? [])];
}

/** Commands whose name or alias is the start of what was typed, then looser matches. */
function filter(commands: Command[], raw: string): Command[] {
  const query = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return commands;
  const ranked: { command: Command; rank: number }[] = [];
  for (const command of commands) {
    const names = namesOf(command);
    let rank = -1;
    if (names.includes(query)) rank = 0;
    else if (command.arg && names.some((name) => query.startsWith(`${name} `))) rank = 0;
    else if (names.some((name) => name.startsWith(query))) rank = 1;
    else if (names.some((name) => name.includes(query))) rank = 2;
    else if (command.hint.toLowerCase().includes(query)) rank = 3;
    if (rank >= 0) ranked.push({ command, rank });
  }
  return ranked.sort((a, b) => a.rank - b.rank).map((entry) => entry.command);
}

function argumentOf(command: Command, raw: string) {
  const typed = raw.trim().replace(/\s+/g, " ");
  const lower = typed.toLowerCase();
  const name = namesOf(command).find((n) => lower.startsWith(`${n} `));
  return name ? typed.slice(name.length + 1).trim() : "";
}

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function PromptDock({ commands }: { commands: Command[] }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [echo, setEcho] = useState<Echo | null>(null);
  const [shellOpen, setShellOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const listId = `${id}-list`;

  const matches = useMemo(() => filter(commands, query), [commands, query]);
  const showList = open && matches.length > 0;

  useEffect(() => {
    // Platform only decides which shortcut the hint shows.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKey = (event: KeyboardEvent) => {
      const slash = event.key === "/" && !isEditable(event.target) && !event.metaKey && !event.ctrlKey;
      const palette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!slash && !palette) return;
      event.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, showList]);

  function say(input: string, output: string, tone: Tone = "ok") {
    setEcho({ input, output, tone });
  }

  function run(command: Command, raw: string) {
    const typed = raw.trim() || command.name;
    const arg = argumentOf(command, raw);
    const action = command.action;
    setOpen(false);
    setQuery("");
    setActive(0);

    switch (action.kind) {
      case "route":
        say(typed, `cd ${action.href}`);
        router.push(action.href);
        break;
      case "anchor": {
        const target = document.getElementById(action.id);
        if (!target) {
          say(typed, `${action.id}: not on this page`, "error");
          break;
        }
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        target.focus({ preventScroll: true });
        say(typed, `jumped to ${action.id}`);
        break;
      }
      case "external":
        if (action.href.startsWith("mailto:")) {
          window.location.assign(action.href);
          say(typed, "opening your mail app");
        } else {
          window.open(action.href, "_blank", "noopener,noreferrer");
          say(typed, `opened ${action.href.replace(/^https?:\/\//, "")} in a new tab`);
        }
        break;
      case "search": {
        const href = arg ? `/search?q=${encodeURIComponent(arg)}` : "/search";
        say(typed, `cd ${href}`);
        router.push(href);
        break;
      }
      case "theme": {
        const wanted = arg.toLowerCase();
        const next = ["light", "dark", "system"].includes(wanted)
          ? wanted
          : resolvedTheme === "dark"
            ? "light"
            : "dark";
        setTheme(next);
        say(typed, `theme set to ${next}`);
        break;
      }
      case "shell":
        say(typed, "interactive shell opened above; Esc closes it", "info");
        startTransition(() => setShellOpen(true));
        break;
      case "help":
        setOpen(true);
        say(typed, `${commands.length} commands. Use the arrow keys and Enter, or keep typing to filter.`, "info");
        break;
      case "clear":
        setEcho(null);
        setShellOpen(false);
        break;
    }
  }

  function submit() {
    const raw = query.trim();
    if (!raw) return;
    const pick = showList ? matches[active] : undefined;
    if (pick) return run(pick, raw);
    const head = raw.split(/\s+/)[0];
    say(raw, `command not found: ${head}. Type help to see what you can run.`, "error");
    setQuery("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) setOpen(true);
        else setActive((i) => (matches.length ? (i + 1) % matches.length : 0));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) setOpen(true);
        else setActive((i) => (matches.length ? (i - 1 + matches.length) % matches.length : 0));
        break;
      case "Enter":
        event.preventDefault();
        submit();
        break;
      case "Tab": {
        const pick = showList ? matches[active] : undefined;
        const completion = pick ? (pick.arg ? `${pick.name} ` : pick.name) : "";
        // Only complete when it adds something; otherwise Tab moves focus as usual.
        if (completion && completion !== query && !event.shiftKey) {
          event.preventDefault();
          setQuery(completion);
          setActive(0);
        }
        break;
      }
      case "Escape":
        if (open) {
          setOpen(false);
        } else {
          setQuery("");
          inputRef.current?.blur();
        }
        break;
    }
  }

  const shortcut = isMac ? "⌘K" : "Ctrl K";

  return (
    <div className="ht-dock-wrap">
      {shellOpen && (
        <ShellPanel
          onClose={() => {
            setShellOpen(false);
            inputRef.current?.focus();
          }}
        />
      )}
      <div className="ht-dock" onMouseEnter={() => void loadShell()}>
        {showList && (
          <ul id={listId} ref={listRef} role="listbox" aria-label="Commands" className="ht-options">
            {matches.map((command, index) => (
              <li
                key={command.name}
                id={`${id}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={index === active}
                className="ht-option"
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActive(index)}
                onClick={() => run(command, query.trim() || command.name)}
              >
                <span className="ht-option-name">
                  {command.name}
                  {command.arg && <span className="ht-option-arg"> [{command.arg}]</span>}
                </span>
                <span className="ht-option-hint">{command.hint}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="ht-echo" role="status" aria-live="polite">
          {echo && (
            <>
              <span className="ht-echo-in">
                <span aria-hidden="true">~ % </span>
                {echo.input}
              </span>
              <span className={`ht-echo-out ht-tone-${echo.tone}`}>{echo.output}</span>
            </>
          )}
        </div>

        <form
          className="ht-prompt"
          role="search"
          aria-label="Command prompt"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label htmlFor={`${id}-input`} className="ht-ps1">
            <span className="ht-ps1-user">siddhartha</span>
            <span className="ht-ps1-host">@work</span>
            <span className="ht-ps1-cwd"> ~ %</span>
            <span className="sr-only"> Run a command, for example blog, projects or help</span>
          </label>
          <input
            ref={inputRef}
            id={`${id}-input`}
            className="ht-input"
            type="text"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList ? `${id}-opt-${active}` : undefined}
            value={query}
            placeholder="type help, blog, projects…"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            onFocus={() => {
              setOpen(true);
              void loadShell();
            }}
            onBlur={() => setOpen(false)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd className="ht-kbd" aria-hidden="true">
            <span className="ht-kbd-slash">/</span>
            <span className="ht-kbd-mod">{shortcut}</span>
          </kbd>
        </form>
      </div>
    </div>
  );
}
