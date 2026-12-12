"use client";

import { useEffect } from "react";

export default function StudioMountSync() {
  useEffect(() => {
    window.dispatchEvent(new Event("nanya:studio-mount"));
    return () => {
      window.dispatchEvent(new Event("nanya:studio-unmount"));
    };
  }, []);

  return null;
}
