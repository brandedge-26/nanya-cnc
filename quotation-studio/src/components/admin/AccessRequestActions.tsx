"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AccessRequestStatus } from "@/lib/accessRequests";

export default function AccessRequestActions({
  id,
  status,
}: {
  id: string;
  status: AccessRequestStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<AccessRequestStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(next: "approved" | "rejected") {
    setError(null);
    setLoading(next);
    try {
      const res = await fetch(`/api/admin/access-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not update request.");
        setLoading(null);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error.");
      setLoading(null);
    }
  }

  return (
    <div className="admin-request-actions">
      <div className="admin-request-actions-row">
        {status === "pending" && (
          <>
            <button
              type="button"
              className="admin-action-button is-approve"
              onClick={() => decide("approved")}
              disabled={loading !== null}
            >
              {loading === "approved" ? "Approving…" : "Approve"}
            </button>
            <button
              type="button"
              className="admin-action-button is-reject"
              onClick={() => decide("rejected")}
              disabled={loading !== null}
            >
              {loading === "rejected" ? "Rejecting…" : "Reject"}
            </button>
          </>
        )}
        {status === "approved" && (
          <button
            type="button"
            className="admin-action-button is-reject"
            onClick={() => decide("rejected")}
            disabled={loading !== null}
          >
            {loading === "rejected" ? "Revoking…" : "Revoke access"}
          </button>
        )}
        {status === "rejected" && (
          <button
            type="button"
            className="admin-action-button is-approve"
            onClick={() => decide("approved")}
            disabled={loading !== null}
          >
            {loading === "approved" ? "Approving…" : "Approve"}
          </button>
        )}
      </div>
      {error && <span className="admin-request-actions-error">{error}</span>}
    </div>
  );
}
