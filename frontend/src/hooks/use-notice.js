import { useCallback, useState } from "react";

export function useNotice() {
	const [notice, setNotice] = useState({ text: "", error: false });

	const showNotice = useCallback((text, error = false) => {
		setNotice({ text: text, error: error });
	}, []);

	return [notice, showNotice];
}
