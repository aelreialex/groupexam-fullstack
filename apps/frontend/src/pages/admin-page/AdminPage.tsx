import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { AuthenticatedUser } from "@app/shared";
import { Button } from "@app/button";
import { Section } from "@app/section";
import { SectionTitle } from "@app/section-title";
import { AddStaffForm } from "./AddStaffForm";
import { AdminOverview } from "./AdminOverview";
import { AdminPanel } from "./AdminPanel";
import { IngredientStock } from "./IngredientStock";
import { MenuSummary } from "./MenuSummary";
import { StaffList } from "./StaffList";

export function AdminPage() {
    // gets the logged in admin passed down from ProtectedStaffLayout -> RequireAdmin via outlet context
    const user = useOutletContext<AuthenticatedUser>();
    const [isAddingStaff, setIsAddingStaff] = useState(false);

    return (
        <Section>
            {/* page heading, uses SectionTitle so it matches StaffOrdersPage */}
            <div className="mb-8 space-y-2">
                <SectionTitle as="h1" eyebrow="Administration · Översikt">
                    Välkommen, {user.username}!
                </SectionTitle>

                <p className="text-text-primary">
                    Här håller du koll på korvmojen.
                </p>
            </div>

            {/* top row with the 3 stat cards (sales, paid orders, out of stock) */}
            <AdminOverview />

            {/* main dashboard grid: wider staff panel on the left, stock + menu stacked on the right */}
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <AdminPanel
                    title="Personal"
                    headerAside={
                        <Button
                            variant={isAddingStaff ? "secondary" : "primary"}
                            onClick={() => setIsAddingStaff((open) => !open)}
                            aria-expanded={isAddingStaff}
                            aria-controls="add-staff-form"
                        >
                            {isAddingStaff ? "Avbryt" : "+ Lägg till personal"}
                        </Button>
                    }
                >
                    {/* collapsible create-user form, closes itself automatically when a new account is created */}
                    {isAddingStaff && (
                        <div
                            id="add-staff-form"
                            className="mb-6 rounded-md border border-border-subtle bg-bg-surface-muted p-4"
                        >
                            <h3 className="text-base font-bold">
                                Skapa personalkonto
                            </h3>
                            <p className="mt-1 text-sm text-text-secondary">
                                Ge en ny medarbetare en egen inloggning.
                            </p>
                            <AddStaffForm
                                onSuccess={() => setIsAddingStaff(false)}
                            />
                        </div>
                    )}

                    <StaffList />
                </AdminPanel>

                {/* right column */}
                <div className="space-y-6">
                    <IngredientStock />
                    <MenuSummary />
                </div>
            </div>
        </Section>
    );
}
