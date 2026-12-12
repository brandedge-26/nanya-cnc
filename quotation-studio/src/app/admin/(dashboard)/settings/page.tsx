import type { Metadata } from "next";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Account Settings — NANYA CNC Admin",
  robots: { index: false, follow: false },
};

export default function AdminSettingsPage() {
  return (
    <main className="admin-content">
      <div className="admin-heading">
        <h1>Account settings</h1>
        <p>Change the password for your admin account.</p>
      </div>
      <ChangePasswordForm />
    </main>
  );
}
