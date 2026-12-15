import type { Metadata } from "next";
import { Download, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { contentAssetUrl } from "@/lib/supabase/storage";
import { hasAcademicAccess } from "@/lib/academic-access";
import { leaveAcademic } from "@/lib/actions/academic";
import type { Certificate, ResearchPaper } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { AccessGate } from "@/components/AccessGate";
import { ResearchPaperCard } from "@/components/ResearchPaperCard";
import { CertificateWall } from "@/components/CertificateWall";
import { TrackedLink } from "@/components/TrackedLink";

export const metadata: Metadata = {
  title: "Academic",
  description: "Research papers, certifications and resume, available on request.",
  robots: { index: false },
};

export default async function AcademicPage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string }>;
}) {
  const { access } = await searchParams;
  const allowed = await hasAcademicAccess();

  if (!allowed) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <AccessGate status={access} />
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: papers }, { data: certificates }, { data: resumes }] = await Promise.all([
    supabase
      .from("research_papers")
      .select("*")
      .eq("published", true)
      .order("publish_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("certificates")
      .select("*")
      .eq("published", true)
      .order("issue_date", { ascending: false, nullsFirst: false }),
    supabase
      .from("resumes")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .limit(1),
  ]);

  const defaultResume = resumes?.[0];
  const resumeUrl = defaultResume ? contentAssetUrl(defaultResume.file_path) : null;
  const sectionTitle =
    "font-display mb-8 text-2xl font-semibold text-neutral-900 dark:text-white";

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-8 dark:border-white/10">
          <div>
            <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white sm:text-4xl">
              Academic
            </h1>
            <p className="mt-2 max-w-xl text-neutral-600 dark:text-neutral-400">
              Research papers, certifications and the full resume.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {resumeUrl && (
              <TrackedLink
                href={resumeUrl}
                download
                eventKind="download"
                eventTarget={`Resume: ${defaultResume?.label}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-5 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
              >
                <Download size={14} />
                Download Resume
              </TrackedLink>
            )}
            <form action={leaveAcademic}>
              <button
                type="submit"
                className="glass-panel inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm text-neutral-700 transition hover:border-emerald/40 dark:text-neutral-300"
              >
                <LogOut size={14} />
                Lock
              </button>
            </form>
          </div>
        </div>

        {certificates && certificates.length > 0 && (
          <section className="pt-12">
            <h2 className={sectionTitle}>Certifications</h2>
            <CertificateWall certificates={certificates as Certificate[]} />
          </section>
        )}

        {papers && papers.length > 0 && (
          <section className="pt-16">
            <h2 className={sectionTitle}>Research Papers</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {(papers as ResearchPaper[]).map((paper) => (
                <ResearchPaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          </section>
        )}

        {(!certificates || certificates.length === 0) && (!papers || papers.length === 0) && (
          <div className="glass-panel mt-12 rounded-2xl p-12 text-center">
            <p className="text-sm text-neutral-500">Nothing published here yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
