import type { Topic, TopicSlug } from "./schema";

export const topics: Topic[] = [
  {
    slug: "backend",
    name: "Backend engineering",
    short: "Services, data models and the unglamorous work that keeps them correct.",
    description:
      "Posts and projects on backend engineering: databases, migrations, queues and the design of services that stay reliable as they grow.",
    intro: [
      "Backend work is mostly about data and failure: how it is stored, how it moves between services, and what happens when something is slow or down.",
      "This is where I write about PostgreSQL, migrations, queue-driven services and the trade-offs behind them.",
    ],
    tags: ["backend", "database", "postgresql", "mongodb", "migration", "node.js", "go"],
    subTopics: ["Databases & storage", "Distributed systems"],
  },
  {
    slug: "infrastructure",
    name: "Infrastructure & reliability",
    short: "Queues, pipelines, performance and keeping systems up under load.",
    description:
      "Writing on infrastructure and reliability: throughput, queues, ingestion pipelines, performance work and operating production systems.",
    intro: [
      "Infrastructure is where design decisions meet load. I write about throughput, queues, ingestion pipelines and what I learn operating them.",
    ],
    tags: ["infrastructure", "reliability", "performance", "queues", "redis", "aws", "startup"],
    subTopics: ["Distributed systems", "Performance"],
  },
  {
    slug: "open-source",
    name: "Open-source software",
    short: "Tools I build in the open, and what building them teaches.",
    description:
      "Open-source projects by Siddhartha Katiyar and the writing that explains how they work.",
    intro: [
      "I build developer tools in the open. This topic collects the projects and the posts that explain their design.",
    ],
    tags: ["contextos", "open-source"],
    subTopics: [],
  },
  {
    slug: "ai-agent-infrastructure",
    name: "AI agent infrastructure",
    short: "Context engines, retrieval and the plumbing coding agents depend on.",
    description:
      "Writing on the infrastructure behind AI coding agents: context retrieval, MCP, search ranking and memory.",
    intro: [
      "Coding agents are only as good as the context they are given. I write about retrieval, ranking, MCP and memory: the plumbing that decides what an agent sees.",
    ],
    tags: ["mcp", "retrieval", "search", "ast", "sqlite", "contextos"],
    subTopics: ["Context & retrieval", "MCP"],
  },
];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}

export function topicsForTags(tags: string[]): Topic[] {
  const lower = tags.map((tag) => tag.toLowerCase());
  return topics.filter((topic) => topic.tags.some((tag) => lower.includes(tag)));
}

export type { Topic, TopicSlug };
