import Link from "next/link";
import { cookies } from "next/headers";
import LogoutButton from "@/components/admin/LogoutButton";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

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
          <Link href="/admin/settings">Settings</Link>
          <Link href="/">View site ↗</Link>
          <LogoutButton />
        </nav>
      </header>
      {children}
    </>
  );
}
