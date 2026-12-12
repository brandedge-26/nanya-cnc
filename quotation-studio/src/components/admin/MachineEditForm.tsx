"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Machine = { id: string; name: string; series: string; price: number };
type Status = { type: "idle" | "saving" | "success" | "error"; message?: string };

export default function MachineEditForm({ machine }: { machine: Machine }) {
  const router = useRouter();
  const [price, setPrice] = useState(String(machine.price));
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setStatus({ type: "error", message: "Enter a valid price." });
      return;
    }

    setStatus({ type: "saving" });
    try {
      const res = await fetch(`/api/admin/machines/${machine.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: numericPrice }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus({ type: "error", message: data.error || "Save failed." });
        return;
      }
      setStatus({ type: "success", message: "Saved." });
      router.refresh();
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <form className="admin-card" onSubmit={handleSave}>
      <div className="admin-field">
        <label htmlFor="name">Model</label>
        <input id="name" value={machine.name} readOnly />
      </div>
      <div className="admin-field">
        <label htmlFor="series">Series</label>
        <input id="series" value={machine.series} readOnly />
      </div>
      <div className="admin-field">
        <label htmlFor="price">Standard price (USD)</label>
        <input
          id="price"
          type="number"
          min={0}
          step={1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>

      <div className="admin-save-row">
        <button
          type="submit"
          className="primary-button"
          style={{ width: "auto" }}
          disabled={status.type === "saving"}
        >
          {status.type === "saving" ? "Saving…" : "Save changes"}
        </button>
        {status.message && (
          <span className={`admin-save-note${status.type === "error" ? " is-error" : ""}`}>
            {status.message}
          </span>
        )}
      </div>
    </form>
  );
}
