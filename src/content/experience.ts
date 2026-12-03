import type { Experience } from "./schema";

/**
 * Jsmon dates are shown as the year only until the exact start month is confirmed.
 * Migration scale and latency numbers are intentionally left out until the current figures are confirmed.
 */
export const experience: Experience[] = [
  {
    company: "Jsmon",
    role: "Software Development Engineer",
    period: "2025 – Present",
    url: "https://jsmon.sh",
    highlights: [
      "Designed a distributed event-driven microservices platform using Redis queues, enabling independently scalable asynchronous backend workflows.",
      "Developed an Aggregator service for distributed workflow orchestration, retries, and failure recovery across asynchronous backend services.",
      "Led the design and implementation of a centralized PostgreSQL Writer for asynchronous persistence, batched SQL execution, and Redis cache invalidation, sustaining production workloads exceeding 2,000 queued jobs/sec.",
      "Architected a normalized PostgreSQL schema and led the migration from MongoDB to PostgreSQL through schema redesign and SQL optimization.",
      "Built a distributed ingestion pipeline using AWS EC2 workers to collect Common Crawl and Wayback Machine data, storing append-heavy datasets in ClickHouse for analytics.",
    ],
    skills: ["Go", "PostgreSQL", "Redis", "ClickHouse", "AWS", "Microservices"],
    terminalPeriod: "2025 — Present",
    terminalBullets: [
      "Migrated MongoDB → PostgreSQL",
      "Built distributed queue architecture",
      "Backend infrastructure",
    ],
  },
  {
    company: "Cisco Systems",
    role: "Technical Intern",
    period: "Jan 2025 – Jun 2025",
    url: "https://cisco.com",
    highlights: [
      "Built a CLI tool mapping legacy TDL configurations to YANG models, reducing Cisco IOS-XE migration lookup time from hours to 30 seconds.",
      "Built a FastAPI dashboard visualizing TDL-to-YANG migration progress and test coverage.",
    ],
    skills: ["Python", "FastAPI", "YANG", "CLI"],
    terminalPeriod: "2025",
    terminalBullets: ["TDL → YANG CLI tool", "FastAPI migration dashboard"],
  },
  {
    company: "Fidelity International",
    role: "FTC – Technology Intern",
    period: "Jun 2024 – Jul 2024",
    url: "https://fidelityinternational.com",
    highlights: [
      "Designed private key management strategies and reverse-engineered the MetaMask extension for a custom custodian crypto wallet.",
      "Implemented secure backend infrastructure on AWS for managing high-value digital assets.",
    ],
    skills: ["ReactJS", "ExpressJS", "AWS", "Ethers.js"],
    terminalPeriod: "2024",
    terminalBullets: ["Crypto Custodian Platform", "AWS Infrastructure"],
  },
  {
    company: "Siemens",
    role: "Software Engineer Intern",
    period: "Jun 2023 – Jul 2023",
    url: "https://siemens.com",
    highlights: [
      "Built 'ChatConnect,' a full-stack real-time messaging application using Java, Spring Boot, and PostgreSQL.",
    ],
    skills: ["Spring Boot", "PostgreSQL"],
    terminalPeriod: "2023",
    terminalBullets: ["ChatConnect real-time messaging (Spring Boot)"],
  },
];
