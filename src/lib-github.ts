// Pulls the public repos of the GitHub profile at build time.
// Fails soft: if the API is unreachable the section is simply left out and the build still passes.
import { site } from './site';

export interface Repo {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  topics: string[];
  stars: number;
  pushedAt: Date;
}

const headers = (): Record<string, string> => {
  const token = process.env.GITHUB_TOKEN;
  return { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
};

export interface RepoLive {
  description: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  pushedAt: Date;
  release: { tag: string; url: string; date: Date } | null;
}

const liveCache = new Map<string, Promise<RepoLive | null>>();

/** Live details for one repo URL (e.g. a case study's links.repo). Returns null on any failure. */
export function getRepoLive(repoUrl: string | undefined): Promise<RepoLive | null> {
  if (!repoUrl) return Promise.resolve(null);
  const path = new URL(repoUrl).pathname.replace(/^\/|\/$/g, '');
  if (!liveCache.has(path)) {
    liveCache.set(path, (async () => {
      try {
        const res = await fetch(`https://api.github.com/repos/${path}`, { headers: headers() });
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        const r = (await res.json()) as any;
        const rel = await fetch(`https://api.github.com/repos/${path}/releases/latest`, { headers: headers() });
        const rj = rel.ok ? ((await rel.json()) as any) : null; // 404 simply means no releases
        return {
          description: r.description,
          language: r.language,
          topics: r.topics ?? [],
          stars: r.stargazers_count,
          pushedAt: new Date(r.pushed_at),
          release: rj ? { tag: rj.tag_name, url: rj.html_url, date: new Date(rj.published_at) } : null,
        };
      } catch (e) {
        console.warn(`[github] could not fetch ${path}, skipping live details: ${(e as Error).message}`);
        return null;
      }
    })());
  }
  return liveCache.get(path)!;
}

const user = site.github.split('/').filter(Boolean).pop()!;

export async function getRepos(): Promise<Repo[]> {
  try {
    const res = await fetch(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=100`, {
      headers: headers(),
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = (await res.json()) as any[];
    return data
      .filter((r) => !r.fork && !r.archived && !r.private && r.name.toLowerCase() !== user.toLowerCase() && r.name !== 'portfolio')
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        language: r.language,
        topics: r.topics ?? [],
        stars: r.stargazers_count,
        pushedAt: new Date(r.pushed_at),
      }));
  } catch (e) {
    console.warn(`[github] could not fetch repos, skipping section: ${(e as Error).message}`);
    return [];
  }
}
