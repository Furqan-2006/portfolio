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

const user = site.github.split('/').filter(Boolean).pop()!;

export async function getRepos(): Promise<Repo[]> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=100`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-build',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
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
