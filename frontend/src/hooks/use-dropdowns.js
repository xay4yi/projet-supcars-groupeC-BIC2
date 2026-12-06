import { useState } from "react";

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
