import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How It Works — NANYA CNC",
  description: "From possibility to production — how the NANYA CNC Quotation Studio works.",
};

const steps = [
  {
    n: "01",
    title: "Find your machine",
    text: "Explore seven CNC machining centers. Compare travel, table load, dimensions, and complete specifications.",
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Configure your capabilities",
    text: "Select the accessories your application needs. Pricing updates instantly for the chosen model.",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M4 6h16M4 12h16M4 18h16" />
        <circle cx="8" cy="6" r="2" fill="currentColor" stroke="none" />
        <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
        <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "Make it personal",
    text: "Add your name, email, company and project requirements to personalize the quotation.",
    icon: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "Take the next step",
    text: "Review and download your quotation PDF, including technical specifications and the standard accessories package.",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
      </svg>
    ),
  },
];

export default function HowItWorksPage() {
  return (
    <main id="workspace" className="workspace page-simple">
      <section className="page-heading">
        <div>
          <h1>
            From possibility, <span>to production.</span>
          </h1>
          <p>Four steps between you and a complete, personalized NANYA CNC quotation.</p>
        </div>
      </section>

      <section aria-label="How it works">
        <div className="how-steps">
          {steps.map((step) => (
            <div className="how-step" key={step.n}>
              <span className="how-step-bg-number">{step.n}</span>
              <span className="how-step-icon">{step.icon}</span>
              <div className="how-step-heading">
                <span>{step.n}</span>
                <h3>{step.title}</h3>
              </div>
              <p>{step.text}</p>
            </div>
          ))}
        </div>

        <div className="terms-callout">
          Need the commercial details? Review the quotation terms for delivery, warranty, payment
          schedule and FOB pricing from within your quotation review step.
        </div>

        <Link className="back-to-studio" href="/">
          ← Back to Quotation Studio
        </Link>
      </section>
    </main>
  );
}
