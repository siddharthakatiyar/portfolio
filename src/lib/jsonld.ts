import { absoluteUrl, siteConfig } from "@/lib/site";
import { experience, profile, topics, type Project } from "@/content";

export const PERSON_ID = `${siteConfig.url}/#person`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

type JsonLd = Record<string, unknown>;

/** Serialises JSON-LD so a value can never close the <script> tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function personNode(): JsonLd {
  const current = experience[0];
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    url: siteConfig.url,
    image: absoluteUrl("/profile.jpeg"),
    jobTitle: profile.title,
    description: profile.tagline,
    worksFor: { "@type": "Organization", name: current.company, url: current.url },
    sameAs: [profile.social.github, profile.social.x, profile.social.linkedin],
    knowsAbout: topics.map((topic) => topic.name),
  };
}

export function websiteNode(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: siteConfig.url,
    name: siteConfig.name,
    description: profile.description,
    inLanguage: "en",
    publisher: { "@id": PERSON_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${siteConfig.url}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Site-wide graph: WebSite and Person, referenced by @id from every other node. */
export function siteGraph(): JsonLd {
  return { "@context": "https://schema.org", "@graph": [websiteNode(), personNode()] };
}

export function profilePageGraph(path: string): JsonLd {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(),
      {
        "@type": "ProfilePage",
        "@id": `${url}#profilepage`,
        url,
        name: `About ${profile.name}`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbNode(crumbs: Crumb[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function blogPostingNode(input: {
  url: string;
  title: string;
  description: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
  keywords?: string[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${input.url}#article`,
    headline: input.title,
    description: input.description,
    url: input.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.image ? { image: input.image } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    inLanguage: "en",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function softwareSourceCodeNode(project: Project, path: string): JsonLd {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": `${url}#software`,
    name: project.name,
    description: project.summary,
    url,
    codeRepository: project.links.repo,
    programmingLanguage: project.language,
    ...(project.license ? { license: `https://spdx.org/licenses/${project.license}` } : {}),
    author: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function collectionPageNode(input: { path: string; name: string; description: string }): JsonLd {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: input.name,
    description: input.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
  };
}
