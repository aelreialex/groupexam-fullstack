import { useEffect, useRef } from 'react';
import { Button } from '@app/button';

type NissesLabModalProps = {
	isOpen: boolean;
	onClose: () => void;
};

export function NissesLabModal({ isOpen, onClose }: NissesLabModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (isOpen && !dialog.open) {
			dialog.showModal();
		} else if (!isOpen && dialog.open) {
			dialog.close();
		}
	}, [isOpen]);

	return (
		<dialog
			ref={dialogRef}
			onClose={onClose}
			aria-labelledby='nisses-lab-title'
			className='
            fixed inset-0 m-auto
            max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg
            overflow-y-auto rounded-sm
            border-2 border-border-strong
            bg-bg-surface p-6 text-text-primary
            backdrop:bg-black/50'>
			<h2
				id='nisses-lab-title'
				className='font-alfa-slab-one text-3xl text-brand-primary'>
				Nisses korvlabb
			</h2>

			<p className='my-6 font-kalam text-xl'>Jag väljer. Du äter.</p>

			<Button variant='secondary' onClick={onClose}>
				Stäng
			</Button>
		</dialog>
	);
}
