// One-off script: seeds starter Services. Edit or replace them any time from
// the dashboard (/dashboard/services).
// Run with: node --env-file=.env.local scripts/seed-services.mjs

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const services = [
  {
    title: "Data Analytics & Reporting",
    description:
      "Statistical analysis, trend analysis and clear reporting that turns raw numbers into decisions.",
    icon: "trend",
  },
  {
    title: "Dashboards (Excel & Power BI)",
    description:
      "Interactive dashboards and automated reports your team can read at a glance and keep up to date.",
    icon: "chart",
  },
  {
    title: "AI Automation",
    description:
      "AI-enhanced workflows and automations that remove repetitive manual work from your operations.",
    icon: "ai",
  },
  {
    title: "Bots & Integrations",
    description:
      "Custom Telegram and other chat bots, plus integrations that connect the tools you already use.",
    icon: "bot",
  },
  {
    title: "Web Development",
    description:
      "Fast, modern websites and web apps with an admin panel so you can update content yourself.",
    icon: "code",
  },
  {
    title: "Blockchain Research",
    description:
      "Research and data analysis on decentralized systems and on-chain activity.",
    icon: "blockchain",
  },
];

async function main() {
  const { count, error: countError } = await supabase
    .from("services")
    .select("*", { count: "exact", head: true });
  if (countError) throw new Error(countError.message);
  if (count && count > 0) {
    console.log(`services already has ${count} rows — skipping seed.`);
    return;
  }

  const { error } = await supabase
    .from("services")
    .insert(services.map((s, i) => ({ ...s, sort_order: i + 1, published: true })));
  if (error) throw new Error(`Failed to insert services: ${error.message}`);
  console.log(`Seeded ${services.length} services.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
