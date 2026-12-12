import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalog, type Accessory } from "@/lib/catalog";

function money(amount: number) {
  return `$${amount.toLocaleString("en-US")}`;
}

export async function generateStaticParams() {
  const { models } = await getCatalog();
  return models.map((m) => ({ id: m.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/machine-lineup/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { models } = await getCatalog();
  const machine = models.find((m) => m.id === id);
  if (!machine) return {};
  return {
    title: `${machine.name} — NANYA CNC`,
    description: machine.description,
  };
}

export default async function MachineDetailPage({ params }: PageProps<"/machine-lineup/[id]">) {
  const { id } = await params;
  const data = await getCatalog();
  const found = data.models.find((m) => m.id === id);
  if (!found) notFound();
  const machine = found;

  function accessoryPrice(a: Accessory) {
    if (a.price !== null) return a.price;
    return data.prices[machine.id]?.[a.id] ?? null;
  }

  function accessoryPriceLabel(a: Accessory, price: number | null) {
    if (price === null) return "On request";
    return a.variants && a.variants.length > 1 ? `From ${money(price)}` : money(price);
  }

  return (
    <main id="workspace" className="workspace page-simple">
      <div className="breadcrumb">
        <span>NANYA CNC</span>
        <span>/</span>
        <Link href="/machine-lineup">MACHINE LINEUP</Link>
        <span>/</span>
        {machine.name.toUpperCase()}
      </div>

      <div className="dialog-product" style={{ marginTop: 28 }}>
        <img src={`/${machine.image}`} alt={machine.name} />
        <div>
          <div className="section-label">{machine.series.toUpperCase()}</div>
          <h3>{machine.name}</h3>
          <p>{machine.description}</p>
          <div className="price">
            {money(machine.price)}{" "}
            <span style={{ fontSize: 10, color: "#94a0a9", fontWeight: 400 }}>
              USD · standard price
            </span>
          </div>
        </div>
      </div>

      <section className="detail-section">
        <h2 className="section-title">Technical specifications</h2>
        <div className="spec-sections">
          {machine.specs.map((section) => (
            <section className="spec-section" key={section.title}>
              <h4>{section.title.toUpperCase()}</h4>
              {section.rows.map(([label, value]) => (
                <div className="spec-row" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </section>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h2 className="section-title">Standard accessories package</h2>
        <div className="included-list">
          {data.included.map((item) => (
            <div key={item}>
              <svg viewBox="0 0 24 24">
                <path d="m5 13 4 4L19 7" />
              </svg>
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h2 className="section-title">Optional accessories</h2>
        <div className="lineup-grid accessory-overview-grid">
          {data.accessories.map((a) => {
            const p = accessoryPrice(a);
            return (
              <div className="accessory-card" key={a.id}>
                <span className="accessory-category">{a.category}</span>
                <strong>{a.name}</strong>
                <p>{a.description}</p>
                <span className="accessory-price">
                  {accessoryPriceLabel(a, p)}
                  {p !== null && <small>USD</small>}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="detail-section">
        <h2 className="section-title">Terms &amp; conditions</h2>
        <ol className="terms-list">
          {data.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ol>
      </section>

      <Link className="back-to-studio" href="/machine-lineup">
        ← Back to machine lineup
      </Link>
    </main>
  );
}
