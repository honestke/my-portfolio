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
    "A website for a Kenyan business with three divisions: a branding and printing shop, an Honest Sports store with a jersey designer and team orders, and customs clearing and forwarding, all with a shared cart and WhatsApp ordering.",
  technologies: ["HTML", "CSS", "JavaScript"],
  demo_url: null,
  github_url: null,
  project_date: "2026-12-18",
  published: true,
};

const article = {
  slug: "honest-brand-and-customs-website",
  title: "Honest Brand & Customs: one site for branding, sportswear and customs clearing",
  excerpt:
    "A branding shop, a sportswear store with a jersey designer, and a customs quote flow, all ending in a WhatsApp conversation.",
  category: "Projects",
  tags: ["E-commerce", "Logistics", "Kenya"],
  content: `Honest Brand & Customs runs three divisions under one name: branding and printing, sportswear, and customs clearing and forwarding. We built one website that serves all three.

## Honest Brand

- **Six branding services**: custom apparel, corporate branding, large-format printing, personalised gifts, engraving and business stationery.
- A **shop** with categories, sizes, minimum order quantities and prices in Kenyan shillings.
- A **cart** that sends the full order, with the customer's name, delivery area and artwork notes, as a WhatsApp message.

## Honest Sports

- A store for **football jerseys, team kits, tracksuits, training wear, gym wear and accessories**, with search, filters and shop-by-team collections.
- **Official licensed** shirts are labelled and kept apart from original Honest designs.
- A **Jersey Studio** where teams pick a style and colours, upload a crest and enter every player's name, number and size, then see a front and back mockup and an estimate.
- **Bulk team orders** for schools, academies, companies and tournaments, with team prices applied automatically.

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
