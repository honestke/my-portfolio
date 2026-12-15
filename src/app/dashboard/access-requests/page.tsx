import { createClient } from "@/lib/supabase/server";
import type { AccessRequest } from "@/lib/types";
import { approveAccessRequest, deleteAccessRequest, revokeAccessRequest } from "./actions";

function mailtoFor(request: AccessRequest) {
  const subject = "Your Honest Solutions academic access code";
  const expiry = request.expires_at
    ? ` It is valid until ${new Date(request.expires_at).toLocaleDateString()}.`
    : "";
  const body = `Hi ${request.name},\n\nThanks for your interest. Your access code is: ${request.code}\n\nEnter it at the Academic page on the website.${expiry}\n\nBest,\nHonest`;
  return `mailto:${request.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function statusLabel(request: AccessRequest) {
  if (request.status === "approved" && request.expires_at && new Date(request.expires_at) < new Date()) {
    return { text: "Expired", className: "bg-neutral-700/40 text-neutral-400" };
  }
  if (request.status === "approved") return { text: "Approved", className: "bg-green-600/15 text-green-400" };
  if (request.status === "revoked") return { text: "Revoked", className: "bg-red-600/15 text-red-400" };
  return { text: "Pending", className: "bg-yellow-600/15 text-yellow-400" };
}

export default async function AccessRequestsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("access_requests")
    .select("*")
    .order("created_at", { ascending: false });
  const requests = (data ?? []) as AccessRequest[];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Academic Access</h1>
      <p className="mt-2 text-sm text-neutral-400">
        People who ask for access to the Academic area appear here. Approve a request to generate a
        code, then email it to them with the button. Revoke it at any time to lock them out.
      </p>

      <div className="mt-8 space-y-4">
        {requests.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-800 bg-neutral-950 p-6">
            <p className="text-sm text-neutral-400">No access requests yet.</p>
          </div>
        ) : (
          requests.map((request) => {
            const status = statusLabel(request);
            return (
              <div key={request.id} className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{request.name}</p>
                    <p className="text-sm text-neutral-400">{request.email}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Requested {new Date(request.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
                    {status.text}
                  </span>
                </div>

                {request.reason && (
                  <p className="mt-3 rounded-md bg-neutral-950 px-3 py-2 text-sm text-neutral-300">
                    {request.reason}
                  </p>
                )}

                {request.status === "approved" && request.code && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                    <span className="text-neutral-400">Code:</span>
                    <code className="rounded bg-neutral-950 px-2 py-1 font-mono tracking-widest text-white">
                      {request.code}
                    </code>
                    {request.expires_at && (
                      <span className="text-xs text-neutral-500">
                        expires {new Date(request.expires_at).toLocaleDateString()}
                      </span>
                    )}
                    <a
                      href={mailtoFor(request)}
                      className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-500"
                    >
                      Email code
                    </a>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                  {request.status !== "approved" && (
                    <form action={approveAccessRequest} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={request.id} />
                      <select
                        name="days"
                        defaultValue="30"
                        className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 text-neutral-200"
                      >
                        <option value="7">7 days</option>
                        <option value="30">30 days</option>
                        <option value="90">90 days</option>
                        <option value="365">1 year</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-md bg-green-600 px-3 py-1.5 font-medium text-white transition hover:bg-green-500"
                      >
                        {request.status === "revoked" ? "Approve again" : "Approve"}
                      </button>
                    </form>
                  )}
                  {request.status === "approved" && (
                    <form action={revokeAccessRequest}>
                      <input type="hidden" name="id" value={request.id} />
                      <button type="submit" className="text-red-400 underline hover:text-red-300">
                        Revoke
                      </button>
                    </form>
                  )}
                  <form action={deleteAccessRequest}>
                    <input type="hidden" name="id" value={request.id} />
                    <button type="submit" className="text-neutral-400 underline hover:text-neutral-200">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
