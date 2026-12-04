import type { Experience } from "./schema";

/**
 * Jsmon and Cisco bullets are taken verbatim from the current résumé (docs/PUBLISHING.md says to keep them in sync).
 * The job title stays "Software Development Engineer" by decision, even though the résumé says "Software Engineer".
 */
export const experience: Experience[] = [
  {
    company: "Jsmon",
    role: "Software Development Engineer",
    period: "Nov 2025 – Present",
    url: "https://jsmon.sh",
    highlights: [
      "Led the MongoDB-to-PostgreSQL migration of the scan pipeline, from design through execution, across 20+ services (largest table: 1B+ rows).",
      "Designed the central PostgreSQL writer using Redis-backed queues, batched SQL execution and controlled concurrency, decoupling persistence from distributed workers.",
      "Load-tested the backend against a restored 969 GB production database with up to 5,000 simulated users. PostgreSQL tuning cut database CPU from 95% to 44% and fixed an out-of-memory crash. An index audit (60 dropped, 13 added) freed 98 GB and reduced workspace paging latency from 55 s to 0.6 ms. Shipped to production and built a DAU-to-database sizing model.",
      "Diagnosed a production queue stall involving 5.5M queued messages and BLPOP starvation. Built a reliable queue with dead-letter handling.",
      "Shipped Code Security, a hosted multi-user MCP server (OAuth), the admin portal and free scans to production. Built a shared configuration and secrets registry, and a Slack error logger rolled out to approximately 15 services.",
      "Built a distributed ingestion pipeline on AWS EC2 workers, collecting Common Crawl and Wayback Machine data into ClickHouse for security analytics.",
    ],
    skills: ["Go", "PostgreSQL", "Redis", "ClickHouse", "AWS", "Microservices"],
    terminalPeriod: "Nov 2025 — Present",
    terminalBullets: [
      "Led MongoDB → PostgreSQL migration across 20+ services",
      "Central PostgreSQL writer on Redis-backed queues",
      "Shipped Code Security, a hosted multi-user MCP server",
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
