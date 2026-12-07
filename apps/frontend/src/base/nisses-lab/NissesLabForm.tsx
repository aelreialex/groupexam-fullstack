import { useState, type SubmitEvent } from 'react';
import { Button } from '@app/button';

type NissesLabFormProps = {
	isLoading: boolean;
	onGenerate: (message: string) => void;
	lastGeneratedMessage: string;
};

export function NissesLabForm({
	isLoading,
	onGenerate,
	lastGeneratedMessage,
}: NissesLabFormProps) {
	const [message, setMessage] = useState('');
	const isGenerateDisabled =
		isLoading || !message.trim() || message.trim() === lastGeneratedMessage;

	function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		const trimmedMessage = message.trim();

		if (!trimmedMessage || isLoading) return;
		if (isGenerateDisabled) return;

		onGenerate(trimmedMessage);
	}

	return (
		<form onSubmit={handleSubmit} className='mb-6 space-y-3'>
			<label htmlFor='nisses-lab-message' className='block font-bold'>
				Vad är du sugen på?
			</label>

			<textarea
				id='nisses-lab-message'
				value={message}
				onChange={(event) => setMessage(event.target.value)}
				disabled={isLoading}
				required
				rows={3}
				placeholder='Till exempel: stark korv med rostad lök...'
				className='
            block w-full resize-y rounded-sm
            border-2 border-border-strong
            bg-bg-surface p-3 text-text-primary
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-border-strong'
			/>

			<Button type='submit' disabled={isGenerateDisabled} className='w-full'>
				Låt Nisse välja!
			</Button>
		</form>
	);
}
