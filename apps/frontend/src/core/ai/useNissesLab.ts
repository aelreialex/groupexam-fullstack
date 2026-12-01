import { useState } from 'react';
import type { ValidatedGeneratedDish } from '@app/shared';
import { generateDish } from './ai.api';

export function useNissesLab() {
	const [dish, setDish] = useState<ValidatedGeneratedDish | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string>();

	async function handleGenerate(message: string) {
		const trimmedMessage = message.trim();

		if (!trimmedMessage || isLoading) return;

		setIsLoading(true);
		setError(undefined);
		setDish(null);

		try {
			const generatedDish = await generateDish(trimmedMessage);
			setDish(generatedDish);
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Nisse kunde inte välja en korv. Försök igen.',
			);
		} finally {
			setIsLoading(false);
		}
	}

	return {
		dish,
		isLoading,
		error,
		handleGenerate,
	};
}
