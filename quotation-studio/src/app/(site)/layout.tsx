import Header from "@/components/Header";
import OnboardingSplash from "@/components/OnboardingSplash";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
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
