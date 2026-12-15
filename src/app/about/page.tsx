import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchGitHubRepos } from "@/lib/github";
import type { Education, Project, Skill, WorkExperience } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { SkillsSection } from "@/components/SkillsSection";
import { Timeline, type TimelineEntry } from "@/components/Timeline";
import { PortfolioStats, type PortfolioStat } from "@/components/PortfolioStats";
import { AchievementBadges } from "@/components/AchievementBadges";

export const metadata: Metadata = {
  title: "About",
  description: "The team and founder behind Honest Solutions: skills, experience and education.",
};

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short" });
}

function dateRange(start: string | null, end: string | null, isCurrent?: boolean) {
  const startLabel = formatDate(start) ?? "—";
  const endLabel = isCurrent ? "Present" : (formatDate(end) ?? "—");
  return `${startLabel} – ${endLabel}`;
}

function computeYearsExperience(earliestStart: string | undefined) {
  if (!earliestStart) return 0;
  const elapsedMs = Date.now() - new Date(earliestStart).getTime();
  return Math.max(0, Math.floor(elapsedMs / (365.25 * 24 * 60 * 60 * 1000)));
}

export default async function AboutPage() {
  const supabase = await createClient();

  const [
    { data: skills },
    { data: experience },
    { data: education },
    { data: projects },
    { data: certificates },
    { data: papers },
    { data: settings },
  ] = await Promise.all([
    supabase.from("skills").select("*").eq("published", true).order("sort_order", { ascending: true }),
    supabase
      .from("work_experience")
      .select("*")
      .eq("published", true)
      .order("start_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("education")
      .select("*")
      .eq("published", true)
      .order("start_date", { ascending: false, nullsFirst: false }),
    supabase.from("projects").select("*").eq("published", true),
    supabase.from("certificates").select("id").eq("published", true),
    supabase.from("research_papers").select("id").eq("published", true),
    supabase.from("site_settings").select("github_username").eq("id", 1).single(),
  ]);

  const repos = await fetchGitHubRepos(settings?.github_username);

  const mainProjects = ((projects ?? []) as Project[]).filter(
    (p) => p.category?.toLowerCase() !== "funzone",
  );

  const experienceEntries: TimelineEntry[] = ((experience ?? []) as WorkExperience[]).map((exp) => ({
    id: exp.id,
    title: exp.role,
    subtitle: exp.company + (exp.location ? ` · ${exp.location}` : ""),
    dateRange: dateRange(exp.start_date, exp.end_date, exp.is_current),
    description: exp.description,
    bullets: exp.achievements,
  }));

  const educationEntries: TimelineEntry[] = ((education ?? []) as Education[]).map((edu) => ({
    id: edu.id,
    title: `${edu.degree}${edu.field_of_study ? `, ${edu.field_of_study}` : ""}`,
    subtitle: edu.institution,
    dateRange: dateRange(edu.start_date, edu.end_date),
    description: edu.description,
  }));

  const earliestStart = ((experience ?? []) as WorkExperience[])
    .map((e) => e.start_date)
    .filter((d): d is string => Boolean(d))
    .sort()[0];
  const yearsExperience = computeYearsExperience(earliestStart);

  const stats: PortfolioStat[] = [
    { label: "Projects", value: mainProjects.length, icon: "projects" },
    { label: "Certifications", value: certificates?.length ?? 0, icon: "certificates" },
    { label: "Research Papers", value: papers?.length ?? 0, icon: "papers" },
    { label: "Skills", value: skills?.length ?? 0, icon: "skills" },
    { label: "Years Experience", value: yearsExperience, suffix: "+", icon: "experience" },
  ];

  const hasStats = stats.some((s) => s.value > 0);
  const sectionTitle =
    "font-display mb-8 text-2xl font-semibold text-neutral-900 dark:text-white";

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
        <div className="border-b border-black/10 pb-8 dark:border-white/10">
          <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white sm:text-4xl">
            About Honest Solutions
          </h1>
          <p className="mt-2 max-w-xl text-neutral-600 dark:text-neutral-400">
            Honest Solutions is a data, AI and web studio founded by Honest Mbeheze. We turn raw
            data and rough ideas into dashboards, automations and software that people actually use.
          </p>
        </div>

        {hasStats && (
          <section className="pt-10">
            <PortfolioStats stats={stats} />
            <div className="mt-4">
              <AchievementBadges
                counts={{
                  projects: mainProjects.length,
                  certificates: certificates?.length ?? 0,
                  papers: papers?.length ?? 0,
                  repos: repos.length,
                  yearsExperience,
                }}
              />
            </div>
          </section>
        )}

        {skills && skills.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Skills</h2>
            <SkillsSection skills={skills as Skill[]} />
          </section>
        )}

        {experienceEntries.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Experience</h2>
            <Timeline entries={experienceEntries} />
          </section>
        )}

        {educationEntries.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Education</h2>
            <Timeline entries={educationEntries} />
          </section>
        )}

        <section className="pt-16">
          <div className="glass-panel rounded-2xl p-8 text-center">
            <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-white">
              Academic work &amp; credentials
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
              Research papers, certifications and the full resume are available on request.
            </p>
            <Link
              href="/academic"
              className="mt-5 inline-block rounded-full bg-emerald px-6 py-3 text-sm font-medium text-black transition hover:brightness-110"
            >
              Open the Academic area
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
