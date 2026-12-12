import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — NANYA CNC",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <link rel="stylesheet" href="/admin.css" />
      {children}
    </div>
  );
}
