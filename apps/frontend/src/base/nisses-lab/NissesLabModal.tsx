import { useEffect, useRef } from 'react';
import { Button } from '@app/button';
import NisseFace from '../../assets/images/nisse-face.png';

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

			<div className='my-6 flex items-center gap-5'>
				<img
					src={NisseFace}
					alt=''
					className='h-24 w-24 shrink-0 object-contain'
				/>
				<p className='font-kalam text-2xl'>Jag väljer. Du äter.</p>
			</div>

			<div className='mb-6 space-y-4 border-y border-dashed border-border-subtle py-5'>
				<h3 className='font-alfa-slab-one text-xl'>Grillad korv med bröd</h3>
				<p>Rostad lök, bostongurka och senap.</p>

				<p>Till det: en Pucko.</p>

				<div className='flex items-center justify-between gap-4'>
					<span>Hela menyn</span>

					<span className='font-alfa-slab-one text-2xl text-brand-primary'>
						62 kr
					</span>
				</div>

				<p className='font-kalam text-xl'>Det här duger.</p>
			</div>

			<div className='flex flex-col gap-3'>
				<Button disabled>Lägg i kundkorg</Button>

				<Button variant='secondary' disabled>
					Slumpa om
				</Button>
				<Button
					variant='secondary'
					onClick={onClose}
					className='
                cursor-pointer self-center px-3 py-2 underline
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-border-strong'>
					Stäng
				</Button>
			</div>
		</dialog>
	);
}
