import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Machine Lineup — NANYA CNC",
  description: "Browse all seven NANYA CNC machining centers and view full specifications.",
};

export default async function MachineLineupPage() {
  const { models } = await getCatalog();

  return (
    <main id="workspace" className="workspace page-simple">
      <section className="page-heading">
        <div>
          <h1>
            The lineup. <span>Find your production advantage.</span>
          </h1>
          <p>Every NANYA CNC machining center, side by side.</p>
        </div>
      </section>

      <section aria-label="Machine collection">
        <div className="lineup-grid">
          {models.map((m) => (
            <div key={m.id} className="lineup-card">
              <div className="lineup-card-image">
                <img src={`/${m.image}`} alt={m.name} loading="lazy" />
              </div>
              <span className="lineup-card-series">
                {m.series === "Compact Series" ? "COMPACT SERIES" : "HIGH PERFORMANCE LINE"}
              </span>
              <strong>{m.name}</strong>
              <Link href={`/machine-lineup/${m.id}`} className="outline-button">
                View Details
              </Link>
            </div>
          ))}
        </div>

        <Link className="back-to-studio" href="/">
          ← Back to Quotation Studio
        </Link>
      </section>
    </main>
  );
}
