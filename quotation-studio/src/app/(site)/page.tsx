import Script from "next/script";
import { preload } from "react-dom";
import StudioMountSync from "@/components/StudioMountSync";

export default function Home() {
  preload("/assets/nv-1270.png", { as: "image" });

  return (
    <>
      <StudioMountSync />
      <main id="workspace" className="workspace">
        <section className="page-heading">
          <div>
            <h1>
              Precision, <span>configured.</span>
            </h1>
            <p>Explore the machine. Shape your next move.</p>
          </div>
        </section>
        <nav className="stepper" aria-label="Quotation steps" id="stepper"></nav>
        <div className="workspace-grid">
          <div className="main-column" id="main-column"></div>
          <aside className="summary" id="summary" aria-label="Your quotation summary"></aside>
        </div>
        <footer className="page-footer">
          <span>
            © <span id="year"></span> NANYA CNC <span className="footer-sep">/</span> Precision in
            every detail.
          </span>
          <button data-action="terms">
            Quotation terms <span>↗</span>
          </button>
          <span className="footer-status">
            <i></i> YOUR NEXT CHAPTER IN MANUFACTURING
          </span>
        </footer>
      </main>
      <div className="mobile-bar" id="mobile-bar"></div>
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
      <dialog className="dialog" id="dialog" aria-labelledby="dialog-title">
        <div id="dialog-content"></div>
      </dialog>
      <noscript>
        <p className="noscript">Please enable JavaScript to configure your NANYA CNC quotation.</p>
      </noscript>

      <Script src="/assets/pdf-lib.min.js" strategy="afterInteractive" />
      <Script src="/app.js" type="module" strategy="afterInteractive" />
    </>
  );
}
