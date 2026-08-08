// One-off script: seeds the first real Bots entry.
// Run with: node --env-file=.env.local scripts/seed-bot.mjs

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

async function main() {
  const { error } = await supabase.from("bots").insert({
    name: "@honestke_polymarket_bot",
    platform: "Telegram",
    description: "Telegram bot for Polymarket prediction markets.",
    status: "active",
    link_url: "https://t.me/honestke_polymarket_bot",
    sort_order: 1,
    published: true,
  });

  if (error) throw new Error(`Failed to insert bot: ${error.message}`);
  console.log("Seeded bot: @honestke_polymarket_bot");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
