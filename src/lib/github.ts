export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  topics?: string[];
};

const DEFAULT_GITHUB_USERNAME = process.env.GITHUB_USERNAME || "honestke";

// Add this topic to a repo on GitHub to keep it off the public site.
export const HIDE_FROM_PORTFOLIO_TOPIC = "hide-from-portfolio";

// How often (in seconds) the site asks GitHub for the latest repos.
const GITHUB_REVALIDATE_SECONDS = 3600;

async function requestRepos(username: string | null | undefined, perPage: number): Promise<GitHubRepo[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${username || DEFAULT_GITHUB_USERNAME}/repos?type=owner&sort=pushed&per_page=${perPage}`,
      { headers, next: { revalidate: GITHUB_REVALIDATE_SECONDS } },
    );
    if (!res.ok) return [];
    const repos: GitHubRepo[] = await res.json();
    return Array.isArray(repos) ? repos : [];
  } catch {
    return [];
  }
}

function isShowable(repo: GitHubRepo) {
  return (
    !repo.fork &&
    !repo.archived &&
    !(repo.topics ?? []).includes(HIDE_FROM_PORTFOLIO_TOPIC)
  );
}

/** The six most recently updated public repos (dashboard preview, stats). */
export async function fetchGitHubRepos(username?: string | null): Promise<GitHubRepo[]> {
  const repos = await requestRepos(username, 9);
  return repos.filter(isShowable).slice(0, 6);
}

/**
 * Every public, non-fork, non-archived repo, newest activity first. New repos
 * show up on the site by themselves within an hour of being pushed to GitHub.
 */
export async function fetchAllGitHubRepos(username?: string | null): Promise<GitHubRepo[]> {
  const repos = await requestRepos(username, 100);
  return repos.filter(isShowable);
}

/** Normalises a GitHub URL so "https://github.com/a/b.git/" matches "https://github.com/a/b". */
export function normalizeGitHubUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return url
    .trim()
    .toLowerCase()
    .replace(/^http:\/\//, "https://")
    .replace(/^https:\/\/www\./, "https://")
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
}
