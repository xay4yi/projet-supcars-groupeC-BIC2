import { useEffect, useState } from "react";
import { request } from "../lib/api.js";

// Loads data from the API, and loads it again when the url or the version changes.
export function useResource(url, version, showNotice) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    request(url)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((error) => {
        if (active) showNotice(error.message, true);
      });
    return () => {
      active = false;
    };
  }, [url, version, showNotice]);

  return data;
}
