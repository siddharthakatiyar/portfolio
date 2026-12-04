import type { Project } from "./schema";

export const projects: Project[] = [
  {
    slug: "contextos",
    name: "ContextOS",
    tagline: "Universal knowledge graph for coding agents",
    status: "active",
    summary:
      "Indexes a repository into a local semantic graph so AI coding agents retrieve only the functions, docs and dependencies they need, over MCP.",
    description:
      "ContextOS is an open-source knowledge graph for AI coding agents: local-first hybrid retrieval over a repository, served to any agent through MCP.",
    stack: ["MCP", "Hybrid search", "SQLite FTS5", "Graph expansion", "TypeScript"],
    language: "TypeScript",
    topics: ["ai-agent-infrastructure", "open-source"],
    links: {
      repo: "https://github.com/siddharthakatiyar/ContextOS",
      docs: "https://contextos.siddhartha.work",
      npm: "https://www.npmjs.com/package/@siddharthakatiyar/contextos",
    },
    githubRepo: "siddharthakatiyar/ContextOS",
    npmPackage: "@siddharthakatiyar/contextos",
    license: "MIT",
    featured: true,
    updatedAt: "2026-12-04",
    highlights: [
      "Function-level retrieval from AST symbols instead of whole files.",
      "Hybrid search: SQLite FTS5 with symbol and filename boosts, fused with reciprocal rank fusion, plus optional local embeddings.",
      "Dependency expansion through a relationship graph, and cross-session memory.",
      "Local-first: nothing leaves the machine; any MCP client can use it.",
    ],
    sections: [
      {
        title: "The problem",
        body: [
          "AI coding assistants spend a large share of their tokens searching a repository, and they still miss files that matter. Whole-file context and text search (ripgrep) do not know what a function is, what calls it, or which documentation explains it.",
          "On large codebases that shows up as wasted context, slow answers and confident mistakes. I wrote about the failure mode in “Why AI Coding Agents Get Lost in Large Codebases”.",
        ],
      },
      {
        title: "Approach",
        body: [
          "ContextOS indexes a repository into a semantic graph of chunks: functions, classes, documentation and the relationships between them. At question time it retrieves a small, ranked set of chunks and expands along the graph to pull in dependencies, then compiles an answer under a token budget.",
          "It runs as an MCP server over stdio, so any MCP-capable agent can call it without a custom integration.",
        ],
      },
      {
        title: "Design decisions",
        body: [
          "Local-first storage. The index lives in SQLite with FTS5 (and optional sqlite-vec), so retrieval is fast, private and needs no service to run.",
          "Hybrid ranking. Keyword search is the base; symbol and filename boosts and reciprocal rank fusion combine signals, and embeddings are used only when keyword confidence is low or explicitly enabled.",
          "Precision first. The compile step returns the top-K full bodies and cheap path:line stubs for the rest; agents expand a stub with a ranged read or a single-symbol lookup instead of loading whole files.",
          "Incremental indexing. Stable chunk IDs and line ranges let the index update as files change instead of being rebuilt.",
        ],
      },
      {
        title: "Status",
        body: [
          "Published on npm and actively developed. The README and the docs site cover installation, supported agents and upgrade notes; the design write-up is “Designing a Local-First Context Engine for AI Coding Assistants”.",
        ],
      },
    ],
    terminalDetail: `ContextOS — knowledge graph for coding agents

Indexes a repository into a local semantic graph and serves
the relevant functions, docs and dependencies to any AI
coding agent over MCP.

SQLite FTS5 + graph expansion + ranking. Local-first.`,
  },
  {
    slug: "throttlex",
    name: "ThrottleX",
    tagline: "Distributed API rate limiting and request scheduling",
    status: "experimental",
    statusNote: "Experimental and currently paused.",
    summary:
      "An experimental Go platform for enforcing third-party API rate limits while keeping throughput high: gRPC services, Redis-backed state and a fair multi-tenant scheduler.",
    description:
      "ThrottleX is an experimental distributed rate-limiting and request-scheduling platform written in Go, with Redis state, gRPC services and a fair multi-tenant scheduler.",
    stack: ["Go", "Redis", "Lua", "gRPC", "PostgreSQL"],
    language: "Go",
    topics: ["backend", "infrastructure", "open-source"],
    links: {
      repo: "https://github.com/siddharthakatiyar/throttleX",
      docs: "https://throttlex.siddhartha.work",
    },
    githubRepo: "siddharthakatiyar/throttleX",
    featured: false,
    updatedAt: "2026-12-04",
    highlights: [
      "Redis-backed scheduler with time-weighted priority queues and Deficit Round Robin.",
      "Tenant isolation and atomic Lua-based dequeuing for fair, fault-tolerant scheduling.",
      "Separate services: edge gateway, rate engine, scheduler, provider adapters and control plane.",
    ],
    sections: [
      {
        title: "The problem",
        body: [
          "Applications that call rate-limited third-party APIs, such as LLM providers, either hit limit errors or leave capacity unused. Per-process limiters do not coordinate across instances, and a single shared queue lets one noisy caller starve the rest.",
        ],
      },
      {
        title: "Approach",
        body: [
          "ThrottleX splits the problem into services. An edge gateway accepts requests, a rate engine enforces limits over Redis state through gRPC, provider adapters know each upstream's limits, and a scheduler queues work that cannot run immediately. A control plane backed by PostgreSQL holds configuration.",
        ],
      },
      {
        title: "Design decisions",
        body: [
          "Fair scheduling. The scheduler combines time-weighted priority queues with Deficit Round Robin so each tenant gets a fair share instead of first-come-first-served.",
          "Atomic dequeuing. Dequeue decisions run as Lua scripts inside Redis, so concurrent workers cannot hand out the same work twice.",
          "Tenant isolation. Limits and queues are kept per tenant so one tenant's burst does not consume another's budget.",
        ],
      },
      {
        title: "Status",
        body: [
          "Experimental and currently paused: treat it as a design exploration, not production software. The repository includes a build-and-run guide for every service. The services are written in Go; the docs site is a separate TypeScript app.",
        ],
      },
    ],
    terminalDetail: `ThrottleX — distributed API rate limiting

Experimental, paused. Go services over gRPC with Redis
state and a fair multi-tenant scheduler (priority queues
+ Deficit Round Robin, atomic Lua dequeuing).`,
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getFeaturedProjects() {
  return projects.filter((project) => project.featured);
}
