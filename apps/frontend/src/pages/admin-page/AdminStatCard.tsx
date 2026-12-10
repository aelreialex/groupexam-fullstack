type AdminStatCardProps = {
	title: string;
	value: string;
	iconSrc: string;
	note?: string;
};

// top row status cards, shares the same border + shadow styling as AdminPanel
export function AdminStatCard({
	title,
	value,
	iconSrc,
	note,
}: AdminStatCardProps) {
	return (
		<article className="flex min-w-0 items-center gap-4 rounded-lg border-2 border-border-strong bg-bg-surface p-5 shadow-[3px_3px_0_var(--color-border-strong)]">
			{/* decorative icon on the left, hidden from screen readers since the text already says what it is */}
			<div
				aria-hidden="true"
				className="flex w-14 shrink-0 items-center justify-center self-stretch border-r border-border-subtle pr-4"
			>
				<img
					src={iconSrc}
					alt=""
					className="h-10 w-10 object-contain"
				/>
			</div>

			{/* min-w-0 lets long text wrap inside flex instead of pushing out of the card */}
			<div className="min-w-0 space-y-1">
				<h2 className="font-alfa-slab-one text-sm text-brand-primary">
					{title}
				</h2>

				<p className="wrap-break-word font-alfa-slab-one text-2xl text-text-primary">
					{value}
				</p>

				{note && <p className="text-xs text-text-secondary">{note}</p>}
			</div>
		</article>
	);
}
