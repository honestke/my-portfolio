import { Lock, MessageCircle } from "lucide-react";
import { enterAcademicCode, requestAcademicAccess } from "@/lib/actions/academic";
import { TrackedLink } from "@/components/TrackedLink";

const WHATSAPP_URL = `https://wa.me/254718880567?text=${encodeURIComponent(
  "Hello Honest Solutions, I'd like an access code for the Academic area.",
)}`;

const inputClass =
  "w-full rounded-lg border border-black/10 bg-white/60 px-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-emerald dark:border-white/10 dark:bg-white/5 dark:text-white";
const labelClass = "mb-1 block text-left text-xs font-medium text-neutral-600 dark:text-neutral-400";

export function AccessGate({ status }: { status?: string }) {
  return (
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-32">
      <div className="text-center">
        <span className="glass-panel mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-emerald">
          <Lock size={24} />
        </span>
        <h1 className="font-display mt-6 text-3xl font-bold text-neutral-900 dark:text-white sm:text-4xl">
          Academic Area
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-neutral-600 dark:text-neutral-400">
          Research papers, certifications and the full resume are shared with employers, clients and
          academic contacts on request. Enter your access code, or request one below.
        </p>
      </div>

      {status === "invalid" && (
        <p className="mx-auto mt-6 max-w-md rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-center text-sm text-red-500">
          That code is not valid, has expired or was revoked. Please check it and try again.
        </p>
      )}
      {status === "error" && (
        <p className="mx-auto mt-6 max-w-md rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-center text-sm text-red-500">
          Something went wrong. Please fill in your name and email and try again.
        </p>
      )}
      {status === "requested" && (
        <p className="mx-auto mt-6 max-w-md rounded-lg border border-emerald/30 bg-emerald/10 px-4 py-2 text-center text-sm text-emerald">
          Request received. You will get your access code by email once it is approved.
        </p>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <form action={enterAcademicCode} className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            I have a code
          </h2>
          <div>
            <label htmlFor="code" className={labelClass}>
              Access code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              required
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="XXXXXXXXXX"
              className={`${inputClass} font-mono uppercase tracking-widest`}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-emerald px-5 py-2.5 text-sm font-medium text-black transition hover:brightness-110"
          >
            Unlock
          </button>
          <div className="border-t border-black/10 pt-4 text-center dark:border-white/10">
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Need a code? Message us on WhatsApp
            </p>
            <TrackedLink
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              eventKind="outbound_click"
              eventTarget="WhatsApp: academic access"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald underline-offset-2 hover:underline"
            >
              <MessageCircle size={15} />
              +254 718 880 567
            </TrackedLink>
          </div>
        </form>

        <form action={requestAcademicAccess} className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
            Request access
          </h2>
          <div>
            <label htmlFor="name" className={labelClass}>
              Your name
            </label>
            <input id="name" name="name" type="text" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input id="email" name="email" type="email" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="reason" className={labelClass}>
              Organisation / reason (optional)
            </label>
            <textarea id="reason" name="reason" rows={2} className={inputClass} />
          </div>
          <button
            type="submit"
            className="glass-panel w-full rounded-full px-5 py-2.5 text-sm font-medium text-neutral-900 transition hover:border-emerald/40 dark:text-white"
          >
            Request a code
          </button>
        </form>
      </div>
    </div>
  );
}
