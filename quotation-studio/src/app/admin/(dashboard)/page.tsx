import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Dashboard — NANYA CNC Admin",
  robots: { index: false, follow: false },
};

function money(amount: number) {
  return `$${amount.toLocaleString("en-US")}`;
}

export default async function AdminDashboardPage() {
  const data = await getCatalog();
  const machinePrices = data.models.map((m) => m.price);
  const minPrice = Math.min(...machinePrices);
  const maxPrice = Math.max(...machinePrices);
  const flatAccessories = data.accessories.filter((a) => a.price !== null).length;

  return (
    <main className="admin-content">
      <div className="admin-heading">
        <h1>Pricing dashboard</h1>
        <p>Manage standard machine prices and accessory pricing.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Machines</span>
          <strong>{data.models.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Accessories</span>
          <strong>{data.accessories.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Price range</span>
          <strong>
            {money(minPrice)} – {money(maxPrice)}
          </strong>
        </div>
        <div className="admin-stat-card">
          <span>Fixed-price accessories</span>
          <strong>
            {flatAccessories} / {data.accessories.length}
          </strong>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <h2>Machines</h2>
            <span className="admin-panel-count">{data.models.length} items</span>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Series</th>
                <th className="admin-table-price-col">Standard price</th>
                <th className="admin-table-action"></th>
              </tr>
            </thead>
            <tbody>
              {data.models.map((m) => (
                <tr key={m.id}>
                  <td data-label="Model">
                    <strong>{m.name}</strong>
                  </td>
                  <td data-label="Series">
                    <span
                      className={`admin-pill${m.series === "Compact Series" ? " is-compact" : ""}`}
                    >
                      {m.series}
                    </span>
                  </td>
                  <td className="admin-price admin-table-price-col" data-label="Standard price">
                    {money(m.price)}
                  </td>
                  <td className="admin-table-action">
                    <Link href={`/admin/machines/${m.id}`} className="admin-edit-link">
                      Edit →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <h2>Accessories</h2>
            <span className="admin-panel-count">{data.accessories.length} items</span>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Accessory</th>
                <th>Category</th>
                <th className="admin-table-price-col">Price</th>
                <th className="admin-table-action"></th>
              </tr>
            </thead>
            <tbody>
              {data.accessories.map((a) => (
                <tr key={a.id}>
                  <td data-label="Accessory">
                    <strong>{a.name}</strong>
                  </td>
                  <td className="admin-muted" data-label="Category">
                    {a.category}
                  </td>
                  <td
                    className={`admin-table-price-col ${a.price === null ? "admin-muted" : "admin-price"}`}
                    data-label="Price"
                  >
                    {a.price === null ? "Per machine / on request" : money(a.price)}
                  </td>
                  <td className="admin-table-action">
                    <Link href={`/admin/accessories/${a.id}`} className="admin-edit-link">
                      Edit →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
