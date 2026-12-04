/**
 * Live numbers for project cards and pages. Every fetcher returns null on any
 * failure so a build or request never breaks because GitHub or npm is down.
 * Set GITHUB_TOKEN (server-side only) to avoid the unauthenticated rate limit.
 */

export interface RepoStats {
  stars: number;
  forks: number;
  pushedAt: string | null;
  language: string | null;
  license: string | null;
}

export interface NpmStats {
  version: string | null;
  weeklyDownloads: number | null;
}

const REVALIDATE = 3600;

export async function getRepoStats(repo: string): Promise<RepoStats | null> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "siddhartha-work-site",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers,
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      stargazers_count?: number;
      forks_count?: number;
      pushed_at?: string;
      language?: string | null;
      license?: { spdx_id?: string } | null;
    };
    if (typeof data.stargazers_count !== "number") return null;
    return {
      stars: data.stargazers_count,
      forks: data.forks_count ?? 0,
      pushedAt: data.pushed_at ?? null,
      language: data.language ?? null,
      license: data.license?.spdx_id ?? null,
    };
  } catch {
    return null;
  }
}

export async function getNpmStats(pkg: string): Promise<NpmStats | null> {
  const encoded = pkg.replace("/", "%2F");
  const [downloads, latest] = await Promise.all([
    fetchJson<{ downloads?: number }>(`https://api.npmjs.org/downloads/point/last-week/${encoded}`),
    fetchJson<{ version?: string }>(`https://registry.npmjs.org/${encoded}/latest`),
  ]);
  if (!downloads && !latest) return null;
  return {
    version: latest?.version ?? null,
    weeklyDownloads: typeof downloads?.downloads === "number" ? downloads.downloads : null,
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: REVALIDATE } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface ProjectStats {
  repo: RepoStats | null;
  npm: NpmStats | null;
}

export async function getProjectStats(project: {
  githubRepo: string;
  npmPackage?: string;
}): Promise<ProjectStats> {
  const [repo, npm] = await Promise.all([
    getRepoStats(project.githubRepo),
    project.npmPackage ? getNpmStats(project.npmPackage) : Promise.resolve(null),
  ]);
  return { repo, npm };
}
