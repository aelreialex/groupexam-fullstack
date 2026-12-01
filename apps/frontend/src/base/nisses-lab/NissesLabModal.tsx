import { useEffect, useRef } from 'react';
import { Button } from '@app/button';
import NisseFace from '../../assets/images/nisse-face.png';

type NissesLabModalProps = {
	isOpen: boolean;
	onClose: () => void;
};

const exampleDish = {
	name: 'Grillad korv med bröd',
	description: 'Det här duger',
	price: 62,
	ingredients: [{ name: 'Grillkorv' }, { name: 'Korvbröd' }],
	extras: [{ name: 'Rostad lök' }, { name: 'Bostongurka' }],
	condiments: [{ name: 'Senap' }],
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
				<h3 className='font-alfa-slab-one text-xl'>{exampleDish.name}</h3>
				<p>
					{exampleDish.ingredients
						.map((ingredient) => ingredient.name)
						.join(', ')}
				</p>

				<p>
					{[...exampleDish.extras, ...exampleDish.condiments]
						.map((ingredient) => ingredient.name)
						.join(', ')}
				</p>

				<div className='flex items-center justify-between gap-4'>
					<span>Pris</span>

					<span className='font-alfa-slab-one text-2xl text-brand-primary'>
						{exampleDish.price} kr
					</span>
				</div>

				<p className='font-kalam text-xl'>{exampleDish.description}</p>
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
