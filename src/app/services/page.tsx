import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/lib/types";
import { serviceIcon } from "@/lib/service-icons";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Services",
  description: "Data analytics, dashboards, AI automation and web solutions for businesses.",
};

export default async function ServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  const services = (data ?? []) as Service[];

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
        <div className="border-b border-black/10 pb-8 dark:border-white/10">
          <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white sm:text-4xl">
            Services
          </h1>
          <p className="mt-2 max-w-xl text-neutral-600 dark:text-neutral-400">
            Practical, honest solutions that turn your data and ideas into working products.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="glass-panel mt-10 rounded-2xl p-12 text-center">
            <p className="text-sm text-neutral-500">Services coming soon.</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {services.map((service) => {
              const Icon = serviceIcon(service.icon);
              return (
                <div
                  key={service.id}
                  className="glass-panel rounded-2xl p-6 transition hover:border-emerald/30"
                >
                  <span className="glass-panel flex h-11 w-11 items-center justify-center rounded-xl text-emerald">
                    <Icon size={20} />
                  </span>
                  <h2 className="font-display mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
                    {service.title}
                  </h2>
                  {service.description && (
                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                      {service.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="glass-panel mt-12 rounded-2xl p-8 text-center">
          <h2 className="font-display text-xl font-semibold text-neutral-900 dark:text-white">
            Have a project in mind?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
            Tell us what you need and we will come back with a clear plan and quote.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-block rounded-full bg-emerald px-6 py-3 text-sm font-medium text-black transition hover:brightness-110"
          >
            Start a conversation
          </Link>
        </div>
      </div>
    </div>
  );
}
