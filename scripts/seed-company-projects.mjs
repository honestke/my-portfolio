// One-off script: adds the Zarifa and Xavier projects (with an article about
// each) to the Work page, and unpublishes the leftover "Sample ..." placeholder
// projects and videos. Safe to re-run. Everything can be edited afterwards from
// the dashboard.
//
// Requires migration 0009 (projects.kind, blog_posts.project_id) to be applied.
// Run with: node --env-file=.env.local scripts/seed-company-projects.mjs

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const projects = [
  {
    slug: "zarifa-agricultural-marketplace",
    title: "Zarifa Agricultural Marketplace",
    category: "Web App",
    kind: "interactive",
    description:
      "A marketplace that links buyers with farmers, suppliers and agribusinesses across Kenya's 47 counties, with search, map view, seller dashboards and an admin panel.",
    technologies: ["Next.js", "React", "Tailwind CSS", "Supabase", "Leaflet"],
    demo_url: "https://zarifa-seven.vercel.app",
    github_url: null,
    project_date: "2026-12-15",
    article: {
      slug: "building-the-zarifa-agricultural-marketplace",
      title: "Building the Zarifa Agricultural Marketplace",
      excerpt:
        "How we built a marketplace that connects Kenyan farmers and buyers, with maps, seller dashboards and moderation.",
      tags: ["Next.js", "Supabase", "Marketplace", "Agriculture"],
      content: `Zarifa connects buyers with farmers, suppliers and agribusinesses across Kenya's 47 counties. It connects buyers and sellers; it does not hold stock.

## What it does

- **Search and filters:** buyers search by category, county, sub-county and town, filter by price and availability, and sort results.
- **Map view and "near me":** listings appear on an OpenStreetMap map, and buyers can search near their own location or a chosen county.
- **Enquiries:** buyers contact sellers through WhatsApp with a pre-filled message, by phone, or with an on-site enquiry form.
- **Seller dashboard:** sellers manage their profile, listings with up to six photos, an enquiry inbox and view counts.
- **Admin dashboard:** admins approve or reject listings, manage users, categories and reports, and edit the site's content without touching code.

## Trust and privacy

Sellers' home addresses are never shown. Only the county, sub-county, town and a map point rounded to about one kilometre are public. New listings are reviewed before they go live, and buyers can report a listing.

## Built with

Next.js, React, Tailwind CSS and Supabase, with Leaflet for the maps.
`,
    },
  },
  {
    slug: "xavier-imports-and-shop",
    title: "Xavier Imports & Shop",
    category: "Web App",
    kind: "interactive",
    description:
      "An online shop for a business that sources cars, electronics, home appliances and lifestyle products from the UK to Kenya: vehicle showroom, real checkout with order tracking, M-Pesa payments, import requests and an admin dashboard.",
    technologies: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "PostgreSQL", "M-Pesa"],
    demo_url: "https://xavierimports.vercel.app",
    github_url: null,
    project_date: "2026-12-13",
    article: {
      slug: "xavier-imports-and-shop-uk-to-kenya-storefront",
      title: "Xavier Imports & Shop: a UK-to-Kenya import storefront",
      excerpt:
        "A premium black, white and gold online shop for vehicles, electronics and appliances imported from the UK.",
      tags: ["E-commerce", "Web Design", "Imports"],
      content: `Xavier Imports & Shop sources and imports cars, electronics, home appliances and lifestyle products from the UK to Kenya. We built the storefront for it.

## What visitors can do

- Browse a **vehicle showroom** and a **product catalogue** with filters.
- See clear **in stock**, **import** and **on request** badges on every item.
- Search the whole catalogue from anywhere on the site.
- Add items to a **shopping bag** and **check out on WhatsApp**, where the order and delivery are confirmed.
- Ask for something that is not listed with the **Import on Request** form.

## Design

A premium black, white and gold look with large product photography, in the style of a luxury car dealer and electronics retailer.

> The products shown in this demo are sample listings.

You can open the live demo from the project card on our Work page.
`,
    },
  },
];

async function upsertProject(p) {
  const { article, ...fields } = p;
  const row = { ...fields, published: true };

  const { data: existing } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", p.slug)
    .maybeSingle();

  let id;
  if (existing) {
    const { error } = await supabase.from("projects").update(row).eq("id", existing.id);
    if (error) throw new Error(`Update project ${p.slug}: ${error.message}`);
    id = existing.id;
  } else {
    const { data, error } = await supabase.from("projects").insert(row).select("id").single();
    if (error) throw new Error(`Insert project ${p.slug}: ${error.message}`);
    id = data.id;
  }

  const post = {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    category: "Projects",
    tags: article.tags,
    status: "published",
    published_at: new Date().toISOString(),
    project_id: id,
  };

  const { data: existingPost } = await supabase
    .from("blog_posts")
    .select("id")
    .eq("slug", article.slug)
    .maybeSingle();

  if (existingPost) {
    const { error } = await supabase.from("blog_posts").update(post).eq("id", existingPost.id);
    if (error) throw new Error(`Update article ${article.slug}: ${error.message}`);
  } else {
    const { error } = await supabase.from("blog_posts").insert(post);
    if (error) throw new Error(`Insert article ${article.slug}: ${error.message}`);
  }

  console.log(`Project + article ready: ${p.title}`);
}

async function unpublishSamples(table, column) {
  const { data, error } = await supabase
    .from(table)
    .update({ published: false })
    .ilike(column, "Sample%")
    .eq("published", true)
    .select("id");
  if (error) throw new Error(`Unpublish samples in ${table}: ${error.message}`);
  console.log(`Unpublished ${data.length} sample row(s) in ${table}`);
}

async function main() {
  for (const p of projects) {
    await upsertProject(p);
  }
  await unpublishSamples("projects", "description");
  await unpublishSamples("youtube_videos", "description");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
