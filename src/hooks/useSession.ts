import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { isChallengeComplete, markChallengeComplete } from "../utils/storage";

export function useSession(site: string) {
	const [completed, setCompleted] = useState(false);

	useEffect(() => {
		isChallengeComplete(site).then(setCompleted);
	}, [site]);

	const complete = async () => {
		await markChallengeComplete(site);
		setCompleted(true);
		toast.success("Challenge complete — go do something meaningful.");
	};

	return { completed, complete };
}
