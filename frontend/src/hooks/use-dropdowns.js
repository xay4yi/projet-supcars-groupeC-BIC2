import { useState } from "react";

// Keeps a single menu open at a time on a page (language, currency, filters...).
export function useDropdowns() {
  const [openName, setOpenName] = useState(null);

  function dropdown(name) {
    return {
      open: openName === name,
      onToggle: (event) => {
        if (event.currentTarget.open) setOpenName(name);
        else if (openName === name) setOpenName(null);
      },
    };
  }

  function closeDropdowns() {
    setOpenName(null);
  }

  return [dropdown, closeDropdowns];
}
