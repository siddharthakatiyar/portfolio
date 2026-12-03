import { experience, profile, projects as contentProjects } from "@/content";

// Everything here is derived from src/content. Edit facts there, not here.

const rule = "────────────────────────────────";

function formatJob(job: (typeof experience)[number]): string {
  return [
    job.terminalPeriod,
    "",
    job.role,
    job.company,
    "",
    ...job.terminalBullets.map((bullet) => `• ${bullet}`),
  ].join("\n");
}

const current = experience[0];
const featured = contentProjects.find((p) => p.featured) ?? contentProjects[0];

export const terminalData = {
  about: `${profile.name}

Backend & Infrastructure Engineer
${profile.title} @ ${current.company}

${profile.heroSubheading}

Interested in:
${profile.interests.slice(0, 4).map((item) => `• ${item}`).join("\n")}`,

  experience: experience.map(formatJob).join(`\n\n${rule}\n\n`),

  skills: [
    ["Languages", profile.skills.languages],
    ["Infrastructure", profile.skills.infrastructure],
    ["Cloud", profile.skills.cloud],
  ]
    .map(([heading, items]) => `${heading as string}\n\n${(items as string[]).join("\n")}`)
    .join(`\n\n${rule}\n\n`),

  stats: `Experience
──────────────────────────────

${profile.title} @ ${current.company}   ${current.terminalPeriod.replace(" — ", "–")}

Focus
──────────────────────────────

Backend Engineering
Infrastructure & Reliability
Open-Source Software
AI Agent Infrastructure

Current
──────────────────────────────

Building ${featured.name}
Writing technical blogs`,

  status: `Current Status
──────────────────────────────

Building:
  ✓ ${featured.name} — ${featured.tagline}

Looking For:
  Interesting backend problems.`,

  whoami: `${profile.name}
Backend & Infrastructure Engineer
${profile.title} @ ${current.company}`,
};

// ─── Projects ──────────────────────────────────────────────────────

export interface ProjectLinks {
  github?: string;
  docs?: string;
  npm?: string;
  site?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  links: ProjectLinks;
  tags: string[];
  detail: string;
}

export const projects: Project[] = contentProjects.map((project) => ({
  id: project.slug,
  title: project.name,
  description: project.tagline,
  links: {
    github: project.links.repo,
    docs: project.links.docs,
    npm: project.links.npm,
  },
  tags: project.stack,
  detail: project.terminalDetail,
}));

// ─── Virtual Filesystem ─────────────────────────────────────────────

export type FSNode =
  | { type: "file"; content: string }
  | { type: "dir"; children: Record<string, FSNode> };

export const filesystem: Record<string, FSNode> = {
  "about.txt": {
    type: "file",
    content: terminalData.about,
  },
  "skills.json": {
    type: "file",
    content: JSON.stringify(
      {
        languages: profile.skills.languages,
        infrastructure: profile.skills.infrastructure,
        cloud: profile.skills.cloud,
      },
      null,
      2
    ),
  },
  "resume.pdf": {
    type: "file",
    content: "Opening resume.pdf...\n\n✓ Success",
  },
  "status.txt": {
    type: "file",
    content: terminalData.status,
  },
  experience: {
    type: "dir",
    children: Object.fromEntries(
      experience.map((job) => [
        `${job.company.split(" ")[0].toLowerCase()}.txt`,
        { type: "file", content: formatJob(job) } satisfies FSNode,
      ])
    ),
  },
  projects: {
    type: "dir",
    children: Object.fromEntries(
      projects.map((project) => [
        `${project.id}.md`,
        { type: "file", content: project.detail } satisfies FSNode,
      ])
    ),
  },
  blog: {
    type: "dir",
    children: {},
  },
};

// ─── Available Commands ─────────────────────────────────────────────

export const availableCommands = [
  "help",
  "about",
  "experience",
  "projects",
  "skills",
  "blog",
  "resume",
  "github",
  "linkedin",
  "contact",
  "stats",
  "status",
  "whoami",
  "pwd",
  "ls",
  "clear",
  "theme",
  "open-post",
  ...projects.map((project) => `open ${project.id}`),
  "cd",
  "cat",
  "repo",
  "source",
];

