import { useCallback, useState } from "react";

export function useNotice() {
  const [notice, setNotice] = useState({ text: "", error: false });

  // useCallback keeps the same function between renders, so effects that depend on it do not run again.
  const showNotice = useCallback((text, error = false) => {
    setNotice({ text: text, error: error });
  }, []);

  return [notice, showNotice];
}
