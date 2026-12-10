export interface DeckChapter {
  id: string;
  num: string;
  label: string;
}

/** The five chapters, in order. The rail, the hero's contents list and the headings read from here. */
export const CHAPTERS: DeckChapter[] = [
  { id: "hello", num: "01", label: "Hello" },
  { id: "work", num: "02", label: "Work" },
  { id: "open-source", num: "03", label: "Open source" },
  { id: "writing", num: "04", label: "Writing" },
  { id: "contact", num: "05", label: "Contact" },
];

export function chapter(id: string): DeckChapter {
  const found = CHAPTERS.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown chapter ${id}`);
  return found;
}
