import { useEffect, useRef } from 'react';
import { Button } from '@app/button';
import type { Ingredient } from '@app/shared';
import { NissesLabIntro } from './NissesLabIntro';
import { NissesLabDish } from './NissesLabDish';
import { NissesLabForm } from './NissesLabForm';

type NissesLabModalProps = {
	isOpen: boolean;
	onClose: () => void;
	dish: DishPreview | null;
	isLoading?: boolean;
	error?: string;
	onRegenerate?: () => void;
	onGenerate: (message: string) => void;
	onAddToCart?: () => void;
};

export type DishPreview = {
	name: string;
	description: string;
	price: number;
	ingredients: Pick<Ingredient, 'name'>[];
	extras: Pick<Ingredient, 'name'>[];
	condiments: Pick<Ingredient, 'name'>[];
};

export function NissesLabModal({
	isOpen,
	onClose,
	dish,
	isLoading = false,
	error,
	onRegenerate,
	onGenerate,
	onAddToCart,
}: NissesLabModalProps) {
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
			<NissesLabIntro />
			<NissesLabForm isLoading={isLoading} onGenerate={onGenerate} />

			{isLoading ? (
				<p role='status' className='my-6 font-kalam text-xl'>
					Nisse funderar. Ha lite tålamod
				</p>
			) : error ? (
				<p role='alert' className='my-6 text-brand-primary'>
					{error}
				</p>
			) : dish ? (
				<NissesLabDish dish={dish} />
			) : null}

			<div className='flex flex-col gap-3'>
				<Button
					onClick={onAddToCart}
					disabled={isLoading || !dish || !onAddToCart}>
					Lägg i kundkorg
				</Button>

				<Button
					variant='secondary'
					onClick={onRegenerate}
					disabled={isLoading || !onRegenerate}>
					{error ? 'Försök igen' : 'Slumpa om'}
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
