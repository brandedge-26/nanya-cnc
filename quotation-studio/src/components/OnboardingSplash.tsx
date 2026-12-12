"use client";

import { useEffect, useState } from "react";

const LOGO_PHASE_MS = 2400;

export default function OnboardingSplash() {
  const [visible, setVisible] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), LOGO_PHASE_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  function handleEnter() {
    setClosing(true);
    setTimeout(() => setVisible(false), 500);
  }

  return (
    <div
      className={`onboarding-splash${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to NANYA CNC"
    >
      <div className={`onboarding-logo${revealed ? " is-settled" : ""}`}>
        <img src="/nanya-logo.png" alt="NANYA CNC" />
      </div>
      {revealed && (
        <div className="onboarding-reveal">
          <h1 className="onboarding-title">Get your quotation</h1>
          <p className="onboarding-subtitle">
            Explore all seven machines in 3D, configure your accessories, and download your
            personalized quotation.
          </p>
          <button className="onboarding-button" onClick={handleEnter} autoFocus>
            Get started →
          </button>
        </div>
      )}
    </div>
  );
}
