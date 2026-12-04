import { useState } from 'react';
import type { ValidatedGeneratedDish } from '@app/shared';
import { generateDish } from './ai.api';

export function useNissesLab() {
	const [dish, setDish] = useState<ValidatedGeneratedDish | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string>();
	const [lastGeneratedMessage, setLastGeneratedMessage] = useState('');

	async function handleGenerate(message: string) {
		const trimmedMessage = message.trim();

		if (!trimmedMessage || isLoading) return;

		setIsLoading(true);
		setError(undefined);
		setDish(null);

		try {
			const generatedDish = await generateDish(trimmedMessage);
			setDish(generatedDish);
			setLastGeneratedMessage(trimmedMessage);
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

	function resetDish() {
		setDish(null);
		setLastGeneratedMessage('');
		setError(undefined);
	}

	return {
		dish,
		isLoading,
		error,
		handleGenerate,
		lastGeneratedMessage,
		resetDish,
	};
}
