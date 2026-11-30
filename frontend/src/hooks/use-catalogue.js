import { useEffect, useState } from "react";
import { request } from "../lib/api.js";

// Loads the public list of cars once, when the page opens.
export function useCatalogue() {
  const [state, setState] = useState({ cars: null, catalogue: null, error: "" });

  useEffect(() => {
    async function load() {
      try {
        const result = await request("/api/cars");
        setState({ cars: result.cars, catalogue: result.catalogue, error: "" });
      } catch (error) {
        setState({ cars: null, catalogue: null, error: error.message });
      }
    }
    load();
  }, []);

  return state;
}
