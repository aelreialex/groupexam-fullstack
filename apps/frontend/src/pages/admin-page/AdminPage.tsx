import { Section } from "@app/section";
import { Pamphlet } from "@app/pamphlet";
import { Button } from "@app/button";
import { AddStaffForm } from "./AddStaffForm";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { type AuthenticatedUser } from "@app/shared";
import { IngredientStock } from "./IngredientStock";
import { AdminNavigation } from "./AdminNavigation";
import { AdminOverview } from "./AdminOverview";
import { StaffPreview } from "./StaffPreview";

export function AdminPage() {
	const user = useOutletContext<AuthenticatedUser>();
	const [isAddingStaff, setIsAddingStaff] = useState(false);
	return (
		<Section compactTop>
			<AdminNavigation />
			<div className="mb-8 space-y-3">
				<h1 className="font-alfa-slab-one text-4xl text-brand-primary md:text-5xl">
					Välkommen, {user.username}!
				</h1>

				<p className="text-text-secondary">
					Här håller du koll på korvmojen.
				</p>
			</div>

			<AdminOverview />

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<Pamphlet
					title="Personal"
					variant="order"
					headerAside={
						<Button
							onClick={() =>
								setIsAddingStaff((isOpen) => !isOpen)
							}
							aria-expanded={isAddingStaff}
							aria-controls="add-staff-form"
						>
							{isAddingStaff ? "Avbryt" : "+ Lägg till personal"}
						</Button>
					}
				>
					{isAddingStaff && (
						<div
							id="add-staff-form"
							className="mb-6 border-b border-border-subtle pb-6"
						>
							<h2 className="text-lg fontbold">
								Skapa personalkonto
							</h2>
							<p className="mt-2 text-sm text-text-secondary">
								Ge en ny medarbetare en egen inloggning.
							</p>
							<AddStaffForm />
						</div>
					)}

					<StaffPreview />
				</Pamphlet>
				<div className="space-y-6">
					<Pamphlet title="Lager">
						<IngredientStock />
					</Pamphlet>

					<Pamphlet title="Meny & dagens lunch">
						<div className="space-y-3">
							<p className="text-xs font-bold uppercase tracking-wide text-brand-primary">
								Planerad funktion
							</p>

							<p className="text-sm text-text-secondary">
								Hantera produkter, bilder, ordning och vilka
								rätter som visas som dagens lunch.
							</p>
						</div>
					</Pamphlet>
				</div>
			</div>
		</Section>
	);
}
