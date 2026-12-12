import { cookies } from "next/headers";
import Header from "@/components/Header";
import OnboardingSplash from "@/components/OnboardingSplash";
import AccessGate from "@/components/AccessGate";
import { ACCESS_REQUEST_COOKIE, verifyAccessRequestToken } from "@/lib/accessSession";
import { getAccessRequestById } from "@/lib/accessRequests";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const requestId = await verifyAccessRequestToken(
    cookieStore.get(ACCESS_REQUEST_COOKIE)?.value
  );
  const accessRequest = requestId ? await getAccessRequestById(requestId) : null;

  if (!accessRequest || accessRequest.status !== "approved") {
    return (
      <AccessGate
        initialStatus={accessRequest ? (accessRequest.status as "pending" | "rejected") : "none"}
        initialEmail={accessRequest?.email}
      />
    );
  }

  return (
    <>
      <a className="skip-link" href="#workspace">
        Skip to quotation
      </a>
      <Header />
      {children}
      <OnboardingSplash />
    </>
  );
}
