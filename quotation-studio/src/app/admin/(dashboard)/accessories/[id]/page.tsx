import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AccessoryEditForm from "@/components/admin/AccessoryEditForm";
import { getCatalog } from "@/lib/catalog";

export async function generateStaticParams() {
  const { accessories } = await getCatalog();
  return accessories.map((a) => ({ id: a.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/accessories/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { accessories } = await getCatalog();
  const accessory = accessories.find((a) => a.id === id);
  return {
    title: accessory
      ? `Edit ${accessory.name} — NANYA CNC Admin`
      : "Edit accessory — NANYA CNC Admin",
    robots: { index: false, follow: false },
  };
}

export default async function AdminAccessoryPage({
  params,
}: PageProps<"/admin/accessories/[id]">) {
  const { id } = await params;
  const data = await getCatalog();
  const accessory = data.accessories.find((a) => a.id === id);
  if (!accessory) notFound();

  const perModelPrices: Record<string, number | undefined> = {};
  for (const m of data.models) {
    perModelPrices[m.id] = data.prices[m.id]?.[accessory.id];
  }

  return (
    <main className="admin-content">
      <div className="admin-breadcrumb">
        <Link href="/admin">← Back to dashboard</Link>
      </div>
      <div className="admin-heading">
        <h1>{accessory.name}</h1>
        <p>Edit pricing for this accessory.</p>
      </div>
      <AccessoryEditForm
        accessory={accessory}
        models={data.models}
        perModelPrices={perModelPrices}
      />
    </main>
  );
}
