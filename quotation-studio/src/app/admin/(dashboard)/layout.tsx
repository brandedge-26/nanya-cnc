import Link from "next/link";
import { cookies } from "next/headers";
import LogoutButton from "@/components/admin/LogoutButton";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { countAccessRequestsByStatus } from "@/lib/accessRequests";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  const counts = await countAccessRequestsByStatus();

  return (
    <>
      <header className="admin-topbar">
        <Link href="/admin" className="admin-brand">
          <img src="/nanya-logo.png" alt="NANYA CNC" />
          <span>
            NANYA CNC
            <small>ADMIN</small>
          </span>
        </Link>
        <nav className="admin-topbar-links">
          {session && <span className="admin-session-email">{session.email}</span>}
          <Link href="/">View site ↗</Link>
          <LogoutButton />
        </nav>
      </header>
      <div className="admin-body">
        <AdminSidebar pendingCount={counts.pending} />
        <div className="admin-main">{children}</div>
      </div>
    </>
  );
}
