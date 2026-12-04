import type { Profile } from "./schema";

/**
 * Single source of truth for who this site is about.
 * Every page, the terminal, the footer, metadata and JSON-LD read from here.
 */
export const profile: Profile = {
  name: "Siddhartha Katiyar",
  title: "Software Development Engineer",
  employer: { name: "Jsmon", url: "https://jsmon.sh" },
  location: "India",
  email: "siddharthakatiyar25@gmail.com",
  heroHeading: "Backend systems, and the infrastructure AI agents run on.",
  heroSubheading:
    "I build reliable backends at Jsmon and open-source tools like ContextOS, a knowledge graph for coding agents.",
  tagline:
    "Backend & infrastructure engineer. Writing about databases, distributed systems and the plumbing behind AI coding agents.",
  description:
    "Backend engineering, infrastructure and open-source tooling for AI coding agents. Writing, projects and notes by Siddhartha Katiyar.",
  bio: [
    "I'm a backend engineer interested in how AI changes the way software systems are designed, maintained and scaled, especially around memory, reliability and developer workflows.",
    "At Jsmon I work on backend infrastructure: queue-driven distributed services, a PostgreSQL data layer and high-throughput ingestion pipelines. Outside work I build open-source tools such as ContextOS and write about what I learn.",
  ],
  interests: [
    "Backend reliability",
    "Distributed systems",
    "Databases & storage",
    "Infrastructure for AI systems",
    "Developer tooling",
    "Memory and context systems",
  ],
  social: {
    github: "https://github.com/siddharthakatiyar",
    x: "https://x.com/siddharthakat25",
    linkedin: "https://www.linkedin.com/in/siddharthakatiyar/",
  },
  twitterHandle: "@siddharthakat25",
  skills: {
    languages: ["Go", "Java", "C++", "Python", "TypeScript"],
    infrastructure: ["PostgreSQL", "Redis", "ClickHouse", "RabbitMQ", "Docker"],
    cloud: ["AWS", "GCP"],
  },
  education: [
    {
      degree: "B.Tech Computer Science",
      school: "Jaypee Institute of Information Technology",
      period: "2021 – 2025",
    },
  ],
  honors: [
    {
      title: "Codeforces Expert",
      description: "Max Rating: 1735 — Best Global Rank: 381 / 38,000+",
      link: "https://codeforces.com/profile/sidXIX",
    },
    {
      title: "CodeChef 5-Star",
      description: "Max Rating: 2068",
      link: "https://www.codechef.com/users/siddharthakat",
    },
    {
      title: "LeetCode Knight",
      description: "Peak Rating: 1895 (Top 5% globally)",
      link: "https://leetcode.com/u/siddharthakatiyar25/",
    },
    {
      title: "NTSE Scholar",
      description: "Awarded the National Talent Search Scholarship by NCERT (2019)",
      link: "",
    },
  ],
  siteRepo: "https://github.com/siddharthakatiyar/portfolio",
  resumeUrl:
    "https://drive.google.com/uc?export=download&id=1329MhUVB6r8BQlW9ZNsfXzXcp71cB9Pl",
  resumePath: "/resume.pdf",
};
