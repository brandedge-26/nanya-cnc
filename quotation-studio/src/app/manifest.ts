import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NANYA CNC — Quotation Studio",
    short_name: "NANYA CNC",
    description:
      "Configure your NANYA CNC machining center, explore seven machines, and download your personalized quotation.",
    start_url: "/",
    display: "standalone",
    background_color: "#101112",
    theme_color: "#101112",
    icons: [
      { src: "/icons/192x192.png", sizes: "288x288", type: "image/png" },
      { src: "/icons/512x512.png", sizes: "768x768", type: "image/png" },
    ],
  };
}
