import type { Order } from '@app/shared';

type OrderSummaryProps = {
	order: Order;
};

export function OrderSummary({ order }: OrderSummaryProps) {
	return (
		<div className='border border-border-subtle text-left'>
			<h2 className='border-b border-border-strong px-4 py-3 font-alfa-slab-one text-brand-primary'>
				Din beställning
			</h2>

			<ul className='divide-y divide-dashed divide-border-subtle px-4'>
				{order.cart.map((item) => {
					const ingredients = [...item.extras, ...item.condiments];

					return (
						<li
							key={item.name}
							className='flex items-start justify-between gap-4 py-3 text-sm'>
							<div>
								<p>
									<span className='font-bold text-brand-primary'>
										{item.quantity} x
									</span>{' '}
									{item.name}
								</p>

								{ingredients.length > 0 && (
									<p className='mt-1 text-xs text-text-secondary'>
										{ingredients
											.map((ingredient) => ingredient.name)
											.join(', ')}
									</p>
								)}
							</div>

							<span className='shrink-0'>{item.totalItemPrice} kr</span>
						</li>
					);
				})}
			</ul>

			<div className='flex items-center justify-between gap-4 border-t border-border-strong px-4 py-3'>
				<span className='text-xs font-bold uppercase'>Totalt betalt</span>
				<span className='font-alfa-slab-one text-lg text-brand-primary'>
					{order.price} kr
				</span>
			</div>
		</div>
	);
}
