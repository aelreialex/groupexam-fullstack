import { useQuery } from "@tanstack/react-query";
import { getMenu } from "../../core/menu/menu.api";
import { AdminPanel } from "./AdminPanel";

// quick read-only overview of whats live on the menu + lunch right now until the dedicated menu page is built
export function MenuSummary() {
	const {
		data: menu,
		isPending,
		isError,
	} = useQuery({
		queryKey: ["menu"],
		queryFn: getMenu,
	});

	const lunchMeals = menu?.meals.filter((meal) => meal.isLunch) ?? [];

	return (
		<AdminPanel title="Meny & dagens lunch">
			{isPending ? (
				<p role="status" className="text-sm text-text-secondary">
					Hämtar meny...
				</p>
			) : isError || !menu ? (
				<p
					role="alert"
					className="text-sm font-semibold text-brand-primary"
				>
					Kunde inte hämta menyn.
				</p>
			) : (
				<div className="space-y-4 text-sm">
					<p className="text-text-secondary">
						Just nu visas{" "}
						<strong className="text-text-primary">
							{menu.meals.length} rätter
						</strong>{" "}
						och{" "}
						<strong className="text-text-primary">
							{menu.drinks.length} drycker
						</strong>{" "}
						på menyn.
					</p>

					{/* list of meals currently flagged as dagens lunch */}
					<div className="space-y-1.5">
						<p className="text-xs font-bold uppercase tracking-wide text-brand-primary">
							Dagens lunch ({lunchMeals.length})
						</p>

						{lunchMeals.length === 0 ? (
							<p className="text-text-secondary">
								Inga rätter markerade som dagens lunch.
							</p>
						) : (
							<ul className="space-y-1 text-text-primary">
								{lunchMeals.map((meal) => (
									<li
										key={meal._id}
										className="flex items-center justify-between gap-2"
									>
										<span>{meal.name}</span>
										<span className="font-bold">
											{meal.price} kr
										</span>
									</li>
								))}
							</ul>
						)}
					</div>

					{/* <p className="border-t border-dashed border-border-subtle pt-3 text-xs text-text-secondary">
						Redigering av meny och lunch kommer under fliken Meny
						&amp; lunch.
					</p> */}
				</div>
			)}
		</AdminPanel>
	);
}
