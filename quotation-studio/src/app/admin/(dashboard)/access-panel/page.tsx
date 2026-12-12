import Link from "next/link";
import type { Metadata } from "next";
import {
  countAccessRequestsByStatus,
  listAccessRequests,
  type AccessRequestStatus,
} from "@/lib/accessRequests";
import AccessRequestActions from "@/components/admin/AccessRequestActions";

export const metadata: Metadata = {
  title: "Access Panel — NANYA CNC Admin",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;
const STATUS_TABS: { key: "all" | AccessRequestStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

function formatDate(date: Date) {
  return new Date(date).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function buildHref(params: { status: string; q: string; page: number }) {
  const sp = new URLSearchParams();
  if (params.status !== "pending") sp.set("status", params.status);
  if (params.q) sp.set("q", params.q);
  if (params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/admin/access-panel?${qs}` : "/admin/access-panel";
}

export default async function AccessPanelPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = (sp.status as "all" | AccessRequestStatus) || "pending";
  const q = sp.q?.trim() || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const [counts, { items, total }] = await Promise.all([
    countAccessRequestsByStatus(),
    listAccessRequests({ status, search: q, page, pageSize: PAGE_SIZE }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="admin-content admin-content-wide">
      <div className="admin-heading">
        <h1>Access Panel</h1>
        <p>Review and approve requests to access the Quotation Studio.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Pending</span>
          <strong>{counts.pending}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Approved</span>
          <strong>{counts.approved}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Rejected</span>
          <strong>{counts.rejected}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Total requests</span>
          <strong>{counts.total}</strong>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-panel">
          <div className="admin-panel-head admin-panel-head-wrap">
            <div className="admin-tabs" role="tablist">
              {STATUS_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={buildHref({ status: tab.key, q, page: 1 })}
                  className={`admin-tab${status === tab.key ? " is-active" : ""}`}
                >
                  {tab.label}
                  <span className="admin-tab-count">
                    {tab.key === "all" ? counts.total : counts[tab.key]}
                  </span>
                </Link>
              ))}
            </div>
            <form className="admin-search" action="/admin/access-panel">
              <input type="hidden" name="status" value={status} />
              <input
                type="search"
                name="q"
                placeholder="Search by email…"
                defaultValue={q}
                aria-label="Search by email"
              />
              <button type="submit">Search</button>
            </form>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Country</th>
                <th>Status</th>
                <th>Requested</th>
                <th>Decided</th>
                <th className="admin-table-action"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td data-label="Email">
                    <strong>{r.email}</strong>
                  </td>
                  <td data-label="Country">
                    {r.countryName} ({r.countryCode})
                  </td>
                  <td data-label="Status">
                    <span className={`admin-status-pill is-${r.status}`}>{r.status}</span>
                  </td>
                  <td data-label="Requested" className="admin-muted">
                    {formatDate(r.createdAt)}
                  </td>
                  <td data-label="Decided" className="admin-muted">
                    {r.decidedAt ? `${formatDate(r.decidedAt)} · ${r.decidedBy}` : "—"}
                  </td>
                  <td className="admin-table-action">
                    <AccessRequestActions id={r.id} status={r.status} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-empty">
                    No requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="admin-pagination">
              {page > 1 ? (
                <Link href={buildHref({ status, q, page: page - 1 })} className="admin-page-link">
                  ← Prev
                </Link>
              ) : (
                <span className="admin-page-link is-disabled">← Prev</span>
              )}
              <span className="admin-page-info">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={buildHref({ status, q, page: page + 1 })} className="admin-page-link">
                  Next →
                </Link>
              ) : (
                <span className="admin-page-link is-disabled">Next →</span>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
