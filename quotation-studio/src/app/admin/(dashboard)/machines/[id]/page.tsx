import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MachineEditForm from "@/components/admin/MachineEditForm";
import { getCatalog } from "@/lib/catalog";

export async function generateStaticParams() {
  const { models } = await getCatalog();
  return models.map((m) => ({ id: m.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/machines/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { models } = await getCatalog();
  const machine = models.find((m) => m.id === id);
  return {
    title: machine ? `Edit ${machine.name} — NANYA CNC Admin` : "Edit machine — NANYA CNC Admin",
    robots: { index: false, follow: false },
  };
}

export default async function AdminMachinePage({ params }: PageProps<"/admin/machines/[id]">) {
  const { id } = await params;
  const { models } = await getCatalog();
  const machine = models.find((m) => m.id === id);
  if (!machine) notFound();

  return (
    <main className="admin-content">
      <div className="admin-breadcrumb">
        <Link href="/admin">← Back to dashboard</Link>
      </div>
      <div className="admin-heading">
        <h1>{machine.name}</h1>
        <p>Edit the standard price for this machine.</p>
      </div>
      <MachineEditForm machine={machine} />
    </main>
  );
}
