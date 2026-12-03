import { Section } from '@app/section';
import { Pamphlet } from '@app/pamphlet';
import { Button } from '@app/button';
import { AddStaffForm } from './AddStaffForm';
import { useState } from 'react';
import { useLoaderData } from 'react-router-dom';
import { authenticatedUserSchema } from '@app/shared';
import { IngredientStock } from './IngredientStock';
import { AdminNavigation } from './AdminNavigation';

export function AdminPage() {
	const user = authenticatedUserSchema.parse(useLoaderData());
	const [isAddingStaff, setIsAddingStaff] = useState(false);
	return (
		<Section>
			<AdminNavigation />
			<div className='mb-8 space-y-3'>
				<p className='text-sm font-bold uppercase tracking-wide text-brand-primary'>
					Administration
				</p>
				<h1 className='font-alfa-slab-one text-4xl text-brand-primary md:text-5xl'>
					Välkommen, {user.username}!
				</h1>

				<p className='text-text-secondary'>Här håller du koll på korvmojen.</p>
			</div>

			<div className='mb-6'>
				<Pamphlet title='Försäljning'>
					<div className='space-y-3'>
						<p className='text-xs font-bold uppercase tracking-wide text-brand-primary'>
							Planerad funktion
						</p>

						<p className='text-sm text-text-secondary'>
							Överblick över försäljning oh betalda betsällningar för en vald
							period.
						</p>
					</div>
				</Pamphlet>
			</div>

			<div className='grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
				<Pamphlet
					title='Personal'
					variant='order'
					headerAside={
						<Button
							onClick={() => setIsAddingStaff((isOpen) => !isOpen)}
							aria-expanded={isAddingStaff}
							aria-controls='add-staff-form'>
							{isAddingStaff ? 'Avbryt' : '+ Lägg till personal'}
						</Button>
					}>
					{isAddingStaff && (
						<div
							id='add-staff-form'
							className='mb-6 border-b border-border-subtle pb-6'>
							<h2 className='text-lg fontbold'>Skapa personalkonto</h2>
							<p className='mt-2 text-sm text-text-secondary'>
								Ge en ny medarbetare en egen inloggning.
							</p>
							<AddStaffForm />
						</div>
					)}

					<div className='space-y-3'>
						<p className='text-sm text-text-secondary'>
							Designförslag med exempelkonton. Listan är inte kopplad till
							personaldatabasen.
						</p>

						<div className='overflow-x-auto'>
							<table className='w-full text-left text-sm'>
								<caption className='sr-only'>
									Exempel på hur personallistan ska visas
								</caption>

								<thead className='border-b border-border-strong'>
									<tr>
										<th scope='col' className='px-3 py-3'>
											Användarnamn
										</th>
										<th scope='col' className='px-3 py-3'>
											Roll
										</th>
									</tr>
								</thead>

								<tbody className='divide-y divide-border-subtle'>
									<tr>
										<td className='px-3 py-3 font-bold'>nisse</td>
										<td className='px-3 py-3'>Admin</td>
									</tr>
									<tr>
										<td className='px-3 py-3 font-bold'>sommarpersonal</td>
										<td className='px-3 py-3'>personal</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</Pamphlet>
				<div className='space-y-6'>
					<Pamphlet title='Lager'>
						<IngredientStock />
					</Pamphlet>

					<Pamphlet title='Meny & dagens lunch'>
						<div className='space-y-3'>
							<p className='text-xs font-bold uppercase tracking-wide text-brand-primary'>
								Planerad funktion
							</p>

							<p className='text-sm text-text-secondary'>
								Hantera produkter, bilder, ordning och vilka rätter som visas
								som dagens lunch.
							</p>
						</div>
					</Pamphlet>
				</div>
			</div>
		</Section>
	);
}
