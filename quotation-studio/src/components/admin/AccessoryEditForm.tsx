"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Accessory = {
  id: string;
  name: string;
  category: string;
  price: number | null;
};
type ModelRef = { id: string; name: string };
type Status = { type: "idle" | "saving" | "success" | "error"; message?: string };

export default function AccessoryEditForm({
  accessory,
  models,
  perModelPrices,
}: {
  accessory: Accessory;
  models: ModelRef[];
  perModelPrices: Record<string, number | undefined>;
}) {
  const router = useRouter();
  const isFlatPrice = accessory.price !== null;
  const [flatPrice, setFlatPrice] = useState(isFlatPrice ? String(accessory.price) : "");
  const [modelPrices, setModelPrices] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const m of models) {
      const value = perModelPrices[m.id];
      initial[m.id] = value === undefined ? "" : String(value);
    }
    return initial;
  });
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    let body: Record<string, unknown>;
    if (isFlatPrice) {
      const numericPrice = Number(flatPrice);
      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        setStatus({ type: "error", message: "Enter a valid price." });
        return;
      }
      body = { price: numericPrice };
    } else {
      const prices: Record<string, number | null> = {};
      for (const [modelId, value] of Object.entries(modelPrices)) {
        if (value.trim() === "") {
          prices[modelId] = null;
          continue;
        }
        const numericPrice = Number(value);
        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
          setStatus({ type: "error", message: `Enter a valid price for ${modelId}.` });
          return;
        }
        prices[modelId] = numericPrice;
      }
      body = { prices };
    }

    setStatus({ type: "saving" });
    try {
      const res = await fetch(`/api/admin/accessories/${accessory.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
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
        <label htmlFor="name">Accessory</label>
        <input id="name" value={accessory.name} readOnly />
      </div>
      <div className="admin-field">
        <label htmlFor="category">Category</label>
        <input id="category" value={accessory.category} readOnly />
      </div>

      {isFlatPrice ? (
        <div className="admin-field">
          <label htmlFor="price">Price (USD) — same for every machine</label>
          <input
            id="price"
            type="number"
            min={0}
            step={1}
            value={flatPrice}
            onChange={(e) => setFlatPrice(e.target.value)}
          />
        </div>
      ) : (
        <div className="admin-field">
          <label>Price per machine (USD) — leave blank for &ldquo;on request&rdquo;</label>
          {models.map((m) => (
            <div className="admin-field-row" key={m.id}>
              <span>{m.name}</span>
              <input
                type="number"
                min={0}
                step={1}
                placeholder="On request"
                value={modelPrices[m.id] ?? ""}
                onChange={(e) =>
                  setModelPrices((prev) => ({ ...prev, [m.id]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>
      )}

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
