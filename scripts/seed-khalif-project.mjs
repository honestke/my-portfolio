// One-off script: adds the Khalif Brands project and its article to the Work
// page. Safe to re-run; it does nothing if the project already exists, so
// dashboard edits are never overwritten.
// Run with: node --env-file=.env.local scripts/seed-khalif-project.mjs

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const project = {
  slug: "khalif-brands-store",
  title: "Khalif Brands",
  category: "Web App",
  kind: "interactive",
  description:
    "An online storefront for a Kenyan brand offering custom branding, printing, personalised gifts, engraving, phone accessories and sportswear, with a product catalogue, cart and WhatsApp ordering.",
  technologies: ["Next.js", "React", "TypeScript"],
  demo_url: null,
  github_url: "https://github.com/honestke/khalif-brands-store",
  project_date: "2026-11-09",
  published: true,
};

const article = {
  slug: "khalif-brands-storefront",
  title: "Khalif Brands: a storefront for a Kenyan merchandise business",
  excerpt:
    "A catalogue, cart and WhatsApp ordering for branded merchandise, printing, gifts and sportswear.",
  category: "Projects",
  tags: ["E-commerce", "Next.js", "Kenya"],
  content: `Khalif Brands offers branded merchandise, design, printing, personalised gifts, engraving, phone accessories, jerseys and sports equipment. We are building its online storefront.

## What it does today

- **Eight service categories**, from custom branding and printing to jerseys and sports equipment.
- A **product catalogue** and **shopping cart**.
- **Ordering on WhatsApp**, straight from the site or from checkout.

## What is next

The store is still in development. The groundwork for **M-Pesa STK push** payments is in place and needs configuring and testing with Safaricom. The admin dashboard is designed but not yet connected to live data.

## Built with

Next.js, React and TypeScript.
`,
  status: "published",
  published_at: new Date().toISOString(),
};

async function main() {
  const { data: existing, error: findError } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", project.slug)
    .maybeSingle();
  if (findError) throw new Error(findError.message);
  if (existing) {
    console.log("Khalif Brands is already on the site. Nothing changed.");
    return;
  }

  const { data, error } = await supabase.from("projects").insert(project).select("id").single();
  if (error) throw new Error(`Insert project: ${error.message}`);

  const { error: postError } = await supabase
    .from("blog_posts")
    .insert({ ...article, project_id: data.id });
  if (postError) throw new Error(`Insert article: ${postError.message}`);

  console.log("Added Khalif Brands project and article.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
