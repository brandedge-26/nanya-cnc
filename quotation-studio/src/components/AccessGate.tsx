"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { COUNTRY_CODES } from "@/lib/countryCodes";

type View = "form" | "pending" | "rejected";

const POLL_MS = 6000;

export default function AccessGate({
  initialStatus,
  initialEmail,
}: {
  initialStatus: "none" | "pending" | "rejected";
  initialEmail?: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialStatus === "none" ? "form" : initialStatus);
  const [email, setEmail] = useState(initialEmail || "");
  const [country, setCountry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (view !== "pending") {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }

    async function poll() {
      try {
        const res = await fetch("/api/access/status");
        const data = await res.json();
        if (data.status === "approved") {
          router.refresh();
        } else if (data.status === "rejected") {
          setView("rejected");
        }
      } catch {
        // Network hiccup — try again on the next tick.
      }
    }

    pollRef.current = setInterval(poll, POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [view, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const [dial, countryName] = country.split("|");
    if (!dial || !countryName) {
      setError("Select your country.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, countryCode: dial, countryName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not submit your request.");
        setSubmitting(false);
        return;
      }
      if (data.status === "approved") {
        router.refresh();
        return;
      }
      setView("pending");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="access-gate" role="dialog" aria-modal="true" aria-label="Request access">
      <div className="access-gate-card">
        <img className="access-gate-logo" src="/nanya-logo.png" alt="NANYA CNC" />

        {view === "form" && (
          <>
            <span className="access-gate-eyebrow">Quotation Studio</span>
            <h1>Request access</h1>
            <p className="access-gate-subtitle">
              Enter your email and country below. Our team will review your request and enable
              the studio for you.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="access-gate-field">
                <label htmlFor="access-email">Email address</label>
                <input
                  id="access-email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="access-gate-field">
                <label htmlFor="access-country">Country</label>
                <select
                  id="access-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select your country
                  </option>
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.name} value={`${c.dial}|${c.name}`}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {error && <p className="access-gate-error">{error}</p>}

              <button type="submit" className="access-gate-button" disabled={submitting}>
                {submitting ? "Sending…" : "Request access"}
              </button>
            </form>
          </>
        )}

        {view === "pending" && (
          <>
            <div className="access-gate-wait-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <circle className="access-gate-wait-face" cx="24" cy="24" r="19" />
                <g className="access-gate-wait-hand">
                  <line x1="24" y1="24" x2="24" y2="12" />
                </g>
                <line className="access-gate-wait-hand-fixed" x1="24" y1="24" x2="31" y2="24" />
              </svg>
            </div>
            <span className="access-gate-eyebrow">Request received</span>
            <h1>Thanks — you&apos;re on the list</h1>
            <div className="access-gate-note">
              <p>
                <strong>We typically approve access within 24 business hours.</strong>
              </p>
              <p>
                You&apos;ll get an email the moment it&apos;s approved
                {email ? (
                  <>
                    {" "}
                    at <strong>{email}</strong>
                  </>
                ) : (
                  ""
                )}
                . This page will unlock on its own too — no need to keep refreshing.
              </p>
            </div>
          </>
        )}

        {view === "rejected" && (
          <>
            <h1>Access not approved</h1>
            <p className="access-gate-subtitle">
              Your request for access to the Quotation Studio wasn&apos;t approved. You can
              submit a new request below.
            </p>
            <button
              type="button"
              className="access-gate-button"
              onClick={() => setView("form")}
            >
              Request access again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
