import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type {
  Bot,
  GalleryImage,
  Project,
  ProjectArticle,
  ProjectArticles,
  YoutubeVideo,
} from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { FilterableProjects } from "@/components/FilterableProjects";
import { TechUsageChart } from "@/components/TechUsageChart";
import { MasonryGallery } from "@/components/MasonryGallery";
import { YoutubeVideoCard } from "@/components/YoutubeVideoCard";
import { BotCard } from "@/components/BotCard";
import { GitHubRepoCard } from "@/components/GitHubRepoCard";
import { fetchAllGitHubRepos, normalizeGitHubUrl } from "@/lib/github";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected projects, bots, videos and more from Honest Solutions.",
};

export default async function WorkPage() {
  const supabase = await createClient();

  const [
    { data: projects },
    { data: galleryImages },
    { data: videos },
    { data: bots },
    { data: articleRows },
    { data: settings },
  ] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("published", true)
        .order("project_date", { ascending: false, nullsFirst: false }),
      supabase
        .from("gallery_images")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("youtube_videos")
        .select("*")
        .eq("published", true)
        .order("published_at", { ascending: false, nullsFirst: false }),
      supabase.from("bots").select("*").eq("published", true).order("sort_order", { ascending: true }),
      supabase
        .from("blog_posts")
        .select("id, title, slug, project_id")
        .eq("status", "published")
        .not("project_id", "is", null)
        .order("published_at", { ascending: false }),
      supabase.from("site_settings").select("github_username").eq("id", 1).single(),
    ]);

  const articlesByProject: ProjectArticles = {};
  for (const row of (articleRows ?? []) as ProjectArticle[]) {
    (articlesByProject[row.project_id] ??= []).push(row);
  }

  const mainProjects = ((projects ?? []) as Project[]).filter(
    (p) => p.category?.toLowerCase() !== "funzone",
  );

  // Public GitHub repos that aren't already shown as a curated project above.
  // New repos appear here by themselves, with no dashboard edits needed.
  const curatedRepoUrls = new Set(
    ((projects ?? []) as Project[])
      .map((p) => normalizeGitHubUrl(p.github_url))
      .filter((url): url is string => Boolean(url)),
  );
  const githubRepos = (await fetchAllGitHubRepos(settings?.github_username)).filter(
    (repo) => !curatedRepoUrls.has(normalizeGitHubUrl(repo.html_url) ?? ""),
  );

  const techCounts = new Map<string, number>();
  for (const project of mainProjects) {
    for (const tech of project.technologies) {
      techCounts.set(tech, (techCounts.get(tech) ?? 0) + 1);
    }
  }
  const techUsage = Array.from(techCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  const sectionTitle =
    "font-display mb-8 text-2xl font-semibold text-neutral-900 dark:text-white";

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
        <div className="border-b border-black/10 pb-8 dark:border-white/10">
          <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white sm:text-4xl">
            Our Work
          </h1>
          <p className="mt-2 max-w-xl text-neutral-600 dark:text-neutral-400">
            Our projects, interactive and physical, with the articles behind them.
          </p>
        </div>

        <section className="pt-12">
          <h2 className={sectionTitle}>Projects</h2>
          {mainProjects.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <p className="text-sm text-neutral-500">Projects coming soon.</p>
            </div>
          ) : (
            <FilterableProjects projects={mainProjects} articles={articlesByProject} />
          )}
        </section>

        {githubRepos.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>More on GitHub</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {githubRepos.map((repo) => (
                <GitHubRepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          </section>
        )}

        {techUsage.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Technology Usage</h2>
            <div className="glass-panel rounded-2xl p-6">
              <TechUsageChart data={techUsage} />
            </div>
          </section>
        )}

        {bots && bots.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Bots</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {(bots as Bot[]).map((bot) => (
                <BotCard key={bot.id} bot={bot} />
              ))}
            </div>
          </section>
        )}

        {videos && videos.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Videos</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(videos as YoutubeVideo[]).map((video) => (
                <YoutubeVideoCard key={video.id} video={video} />
              ))}
            </div>
          </section>
        )}

        {galleryImages && galleryImages.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Gallery</h2>
            <MasonryGallery images={galleryImages as GalleryImage[]} />
          </section>
        )}
      </div>
    </div>
  );
}
