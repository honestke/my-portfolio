// One-off script: adds the Honest Brand & Customs project and its article to
// the Work page. Safe to re-run; it does nothing if the project already exists,
// so dashboard edits are never overwritten.
// Run with: node --env-file=.env.local scripts/seed-honest-project.mjs

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const project = {
  slug: "honest-brand-and-customs",
  title: "Honest Brand & Customs",
  category: "Web App",
  kind: "interactive",
  description:
    "A website for a Kenyan business with two divisions: a branding and printing shop with a cart and WhatsApp ordering, and customs clearing and forwarding with a quote request form.",
  technologies: ["HTML", "CSS", "JavaScript"],
  demo_url: null,
  github_url: null,
  project_date: "2026-12-18",
  published: true,
};

const article = {
  slug: "honest-brand-and-customs-website",
  title: "Honest Brand & Customs: one site for branding and customs clearing",
  excerpt:
    "A shop for branded merchandise and a quote flow for customs clearing, both ending in a WhatsApp conversation.",
  category: "Projects",
  tags: ["E-commerce", "Logistics", "Kenya"],
  content: `Honest Brand & Customs runs two businesses under one name: branding and printing, and customs clearing and forwarding. We built one website that serves both.

## Honest Brand

- **Six branding services**: custom apparel, corporate branding, large-format printing, personalised gifts, engraving and business stationery.
- A **shop** with categories, sizes, minimum order quantities and prices in Kenyan shillings.
- A **cart** that sends the full order, with the customer's name, delivery area and artwork notes, as a WhatsApp message.

## Honest Customs

- **Import, export, motor vehicle and transit clearing**, plus air freight and delivery.
- A plain **four-step explanation** of how clearing works and a checklist of the documents customers usually need.
- A **quote request form** that opens in WhatsApp, so customers can attach their bill of lading, invoice and photos.

## Built with

HTML, CSS and JavaScript, with no build step or backend. All services, products and FAQs live in one data file, so the business can update them without touching the layout.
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
    console.log("Honest Brand & Customs is already on the site. Nothing changed.");
    return;
  }

  const { data, error } = await supabase.from("projects").insert(project).select("id").single();
  if (error) throw new Error(`Insert project: ${error.message}`);

  const { error: postError } = await supabase
    .from("blog_posts")
    .insert({ ...article, project_id: data.id });
  if (postError) throw new Error(`Insert article: ${postError.message}`);

  console.log("Added Honest Brand & Customs project and article.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
