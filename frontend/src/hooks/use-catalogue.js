import { useEffect, useState } from "react";
import { request } from "../lib/api.js";

// Refreshes the fleet when returning from another tab, such as the admin editor.
export function useCatalogue() {
  const [state, setState] = useState({ cars: null, catalogue: null, error: "" });

  useEffect(() => {
    let controller;
    async function load() {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      try {
        const result = await request("/api/cars", { signal: current.signal, cache: "no-store" });
        setState({ cars: result.cars, catalogue: result.catalogue, error: "" });
      } catch (error) {
        if (current.signal.aborted) return;
        setState({ cars: null, catalogue: null, error: error.message });
      }
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") load();
    }
    load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      controller.abort();
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return state;
}
