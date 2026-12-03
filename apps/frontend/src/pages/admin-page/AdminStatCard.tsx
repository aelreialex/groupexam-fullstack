type AdminStatCardProps = {
	title: string;
	value: string;
	iconSrc: string;
	note: string;
};

export function AdminStatCard({
	title,
	value,
	iconSrc,
	note,
}: AdminStatCardProps) {
	return (
		<article className='flex min-w-0 items-center gap-4 rounded-xl border-2 border-border-strong bg-bg-surface p-5 shadow-[3px_4px_0_var(--color-border-strong)]'>
			<div
				aria-hidden='true'
				className='flex w-24 shrink-0 items-center justify-center self-stretch border-r border-border-strong pr-4'>
				<img src={iconSrc} alt='' className='max-w-full' />
			</div>

			<div className='min-w-0 space-y-2'>
				<h2 className='font-alfa-slab-one text-lg text-brand-primary'>
					{title}
				</h2>

				<p className='wrap-break-word font-alfa-slab-one text-3xl text-text-primary'>
					{value}
				</p>

				<p className='text-xs text-text-secondary'>{note}</p>
			</div>
		</article>
	);
}
