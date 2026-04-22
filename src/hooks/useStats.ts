import { useEffect, useState } from "react";
import type { StorageSchema } from "../types";
import { getStorage } from "../utils/storage";

export function useStats() {
	const [stats, setStats] = useState<StorageSchema["stats"] | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getStorage().then((s) => {
			setStats(s.stats);
			setLoading(false);
		});
	}, []);

	return { stats, loading };
}
