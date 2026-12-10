import type { ReactNode } from "react";

type AdminPanelProps = {
	title: string;
	// optional slot on the right side of the panel header, used for buttons or status badges
	headerAside?: ReactNode;
	children: ReactNode;
};

// one shared card wrapper for all admin dashboard boxes instead of mixing Pamphlet variants
// matches AdminStatCard and Button borders + offset shadows so the whole page feels unified
export function AdminPanel({ title, headerAside, children }: AdminPanelProps) {
	return (
		<section className="rounded-lg border-2 border-border-strong bg-bg-surface p-5 shadow-[3px_3px_0_var(--color-border-strong)] sm:p-6">
			{/* top bar of the card, title on the left + optional button/badge on the right */}
			<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
				<h2 className="font-alfa-slab-one text-xl text-brand-primary">
					{title}
				</h2>

				{headerAside}
			</div>

			{children}
		</section>
	);
}
