import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllIngredients } from "../../core/menu/menu.api";
import { AdminPanel } from "./AdminPanel";

export function IngredientStock() {
	// by default only show out-of-stock items so the right column stays compact, user can expand to see all
	const [showAll, setShowAll] = useState(false);

	// shares the same cache as AdminOverview so we dont fetch ingredients twice
	const {
		data: ingredients = [],
		isPending,
		isError,
	} = useQuery({
		queryKey: ["admin", "ingredients"],
		queryFn: getAllIngredients,
	});

	// copy the array before sorting so we dont mutate react-query's cached data
	// puts out-of-stock ingredients at the top, then sorts alphabetically in Swedish
	const sortedIngredients = [...ingredients].sort((a, b) => {
		if (a.inStock !== b.inStock) return a.inStock ? 1 : -1;
		return a.name.localeCompare(b.name, "sv");
	});

	const outOfStock = sortedIngredients.filter((item) => !item.inStock);
	const visibleItems = showAll ? sortedIngredients : outOfStock;

	return (
		<AdminPanel
			title="Lager"
			// only show the warning badge when something is actually out of stock
			headerAside={
				outOfStock.length > 0 && (
					<span className="rounded-sm border border-border-strong bg-bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-primary">
						Behöver ses över
					</span>
				)
			}
		>
			{isPending ? (
				<p role="status" className="text-sm text-text-secondary">
					Hämtar lagerstatus...
				</p>
			) : isError ? (
				<p
					role="alert"
					className="text-sm font-semibold text-brand-primary"
				>
					Kunde inte hämta lagerstatus.
				</p>
			) : (
				<div className="space-y-3">
					{visibleItems.length === 0 ? (
						<p className="text-sm text-text-secondary">
							Alla {ingredients.length} ingredienser finns i
							lager.
						</p>
					) : (
						<ul className="divide-y divide-border-subtle rounded-md border border-border-strong bg-bg-surface-muted/50">
							{visibleItems.map((ingredient) => (
								<li
									key={ingredient._id}
									className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
								>
									<span className="font-semibold">
										{ingredient.name}
									</span>

									<span
										className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
											ingredient.inStock
												? "bg-status-ready/30 text-text-primary"
												: "bg-status-new-order/25 text-brand-primary"
										}`}
									>
										{ingredient.inStock
											? "I lager"
											: "Slut"}
									</span>
								</li>
							))}
						</ul>
					)}

					{/* toggle between just the missing stuff and the full ingredient list */}
					{ingredients.length > 0 && (
						<button
							type="button"
							onClick={() => setShowAll((current) => !current)}
							className="cursor-pointer text-xs font-bold text-brand-primary underline underline-offset-2 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
						>
							{showAll
								? "Visa endast slut i lager"
								: `Visa alla ingredienser (${ingredients.length})`}
						</button>
					)}
				</div>
			)}
		</AdminPanel>
	);
}
