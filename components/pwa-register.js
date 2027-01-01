"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    const browserNavigator = globalThis.navigator;
    if (!("serviceWorker" in (browserNavigator || {})) || process.env.NODE_ENV !== "production") return undefined;
    browserNavigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    return undefined;
  }, []);

  return null;
}
