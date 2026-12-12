"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // clients.claim() in sw.js fires "controllerchange" the moment a worker
    // first takes control of this page too -- not just on later updates. Only
    // a page that was ALREADY controlled by a previous worker should reload
    // when that fires; a first-ever visit has nothing stale to refresh away.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (!hadController) return;

    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }, []);

  return null;
}
