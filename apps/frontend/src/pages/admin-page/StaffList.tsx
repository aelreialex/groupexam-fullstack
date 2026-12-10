import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UpdateUser } from "@app/shared";
import {
	getUsers,
	updateUser,
	type StaffUser,
} from "../../core/users/users.api";

export function StaffList() {
	const queryClient = useQueryClient();
	// keeps track of which row currently has the inline edit buttons open (only one at a time)
	const [editingUserId, setEditingUserId] = useState<string | null>(null);
	const [actionError, setActionError] = useState("");

	const {
		data: users = [],
		isPending,
		isError,
	} = useQuery({
		queryKey: ["admin", "users"],
		queryFn: getUsers,
	});

	// handles PATCH /api/users/:id for both role swaps and active/inactive toggles
	const updateMutation = useMutation({
		mutationFn: ({ id, changes }: { id: string; changes: UpdateUser }) =>
			updateUser(id, changes),
		onSuccess: () => {
			setActionError("");
			// refresh the table after a successful update
			queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
		},
		onError: (err) => {
			// shows backend errors right above the table (e.g. if you try to deactivate the last admin)
			setActionError(
				err instanceof Error
					? err.message
					: "Kunde inte uppdatera användaren.",
			);
		},
	});

	function handleToggleRole(person: StaffUser) {
		const nextRole = person.role === "admin" ? "staff" : "admin";
		updateMutation.mutate({ id: person._id, changes: { role: nextRole } });
	}

	function handleToggleActive(person: StaffUser) {
		updateMutation.mutate({
			id: person._id,
			changes: { isActive: !person.isActive },
		});
	}

	if (isPending) {
		return (
			<p role="status" className="text-sm text-text-secondary">
				Hämtar personal...
			</p>
		);
	}

	if (isError) {
		return (
			<p
				role="alert"
				className="text-sm font-semibold text-brand-primary"
			>
				Kunde inte hämta personallistan.
			</p>
		);
	}

	if (users.length === 0) {
		return (
			<p className="text-sm text-text-secondary">
				Ingen personal registrerad ännu.
			</p>
		);
	}

	return (
		<div className="space-y-3">
			{actionError && (
				<p
					role="alert"
					className="text-sm font-semibold text-brand-primary"
				>
					{actionError}
				</p>
			)}

			{/* overflow-x-auto so the table scrolls sideways on narrow screens instead of breaking the page */}
			<div className="overflow-x-auto rounded-md border border-border-strong">
				<table className="w-full text-left text-sm">
					<caption className="sr-only">
						Registrerade personalkonton
					</caption>

					<thead className="border-b border-border-strong bg-bg-staff-workspace">
						<tr>
							<th scope="col" className="px-4 py-3 font-bold">
								Användarnamn
							</th>
							<th scope="col" className="px-4 py-3 font-bold">
								Roll
							</th>
							<th scope="col" className="px-4 py-3 font-bold">
								Status
							</th>
							<th scope="col" className="px-4 py-3 text-right">
								<span className="sr-only">Åtgärder</span>
							</th>
						</tr>
					</thead>

					<tbody className="divide-y divide-border-subtle">
						{users.map((person) => {
							const isEditing = editingUserId === person._id;
							// only disable the row currently being updated so other rows stay clickable
							const isBusy =
								updateMutation.isPending &&
								updateMutation.variables?.id === person._id;

							return (
								<tr key={person._id}>
									<td className="px-4 py-3.5 font-bold">
										{person.username}
									</td>

									<td className="px-4 py-3.5">
										{person.role === "admin"
											? "Admin"
											: "Personal"}
									</td>

									<td className="px-4 py-3.5">
										<span
											className={`inline-flex rounded-full px-3 py-0.5 text-xs font-bold ${
												person.isActive
													? "bg-status-ready/30 text-text-primary"
													: "bg-status-new-order/25 text-brand-primary"
											}`}
										>
											{person.isActive
												? "Aktiv"
												: "Inaktiv"}
										</span>
									</td>

									{/* swaps between the "Hantera" button and inline action buttons for this row */}
									<td className="px-4 py-3.5 text-right">
										{isEditing ? (
											<div className="flex flex-wrap justify-end gap-2">
												<button
													type="button"
													disabled={isBusy}
													onClick={() =>
														handleToggleRole(person)
													}
													className="cursor-pointer rounded-sm border border-border-strong bg-bg-surface px-2.5 py-1 text-xs font-bold hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-50"
												>
													{person.role === "admin"
														? "Gör till personal"
														: "Gör till admin"}
												</button>

												<button
													type="button"
													disabled={isBusy}
													onClick={() =>
														handleToggleActive(
															person,
														)
													}
													className="cursor-pointer rounded-sm border border-border-strong bg-bg-surface px-2.5 py-1 text-xs font-bold hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-50"
												>
													{person.isActive
														? "Inaktivera"
														: "Aktivera"}
												</button>

												<button
													type="button"
													onClick={() => {
														setEditingUserId(null);
														setActionError("");
													}}
													className="cursor-pointer px-2 py-1 text-xs font-semibold text-text-secondary underline hover:text-text-primary"
												>
													Klar
												</button>
											</div>
										) : (
											<button
												type="button"
												onClick={() => {
													setEditingUserId(
														person._id,
													);
													setActionError("");
												}}
												className="cursor-pointer rounded-sm border border-border-strong bg-bg-surface px-3 py-1 text-xs font-bold shadow-[2px_2px_0_var(--color-border-strong)] hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
											>
												Hantera
											</button>
										)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
