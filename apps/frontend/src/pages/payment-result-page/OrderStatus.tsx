import type { Order } from '@app/shared';
import { Check, Soup, PackageCheck } from 'lucide-react';

type OrderStatusProps = {
	status: Order['status'];
};

export function OrderStatus({ status }: OrderStatusProps) {
	const STATUS_CONTENT = {
		pending: {
			title: 'Vi har tagit emot din order',
			description: 'Köket har fått din beställning.',
		},
		preparing: {
			title: 'Din order tillagas',
			description: 'Vi förbereder din mat.',
		},
		ready: {
			title: 'Din mat är klar!',
			description: 'Din beställning är klar för att hämtas vid disken.',
		},
		completed: {
			title: 'Din beställning är uthämtad',
			description: 'Tack för att du beställde hos Nisses!',
		},
		cancelled: {
			title: 'Din beställning är avbruten',
			description: 'Kontakta personalen om du har frågor om din beställning.',
		},
	} satisfies Record<Order['status'], { title: string; description: string }>;

	const { title, description } = STATUS_CONTENT[status];

	const ORDER_STEPS = [
		{ status: 'pending', label: 'Mottagen', icon: Check },
		{ status: 'preparing', label: 'Tillagas', icon: Soup },
		{ status: 'ready', label: 'Klar att hämtas', icon: PackageCheck },
	] as const;

	return (
		<section
			className='space-y-4 rounded border border-border-subtle p-5 text-left'
			aria-label='OrderStatus'>
			<h2
				className='font-alfa-slab-one text-xl text-brand-primary'
				aria-live='polite'>
				{title}
			</h2>
			<p className='text-sm'>{description}</p>

			<ol className='flex justify-between gap-2'>
				{ORDER_STEPS.map((step) => {
					const Icon = step.icon;

					return (
						<li
							key={step.status}
							className='flex flex-1 flex-col items-center gap-2 text-center'>
							<span className='flex size-11 items-center justify-center rounded-full border border-border-strong'>
								<Icon size={24} aria-hidden='true' />
							</span>

							<span className='text-xs'>{step.label}</span>
						</li>
					);
				})}
			</ol>
		</section>
	);
}
