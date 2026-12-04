const exampleStaff = [
	{ username: 'nisse', role: 'Admin', active: true },
	{ username: 'elin', role: 'Personal', active: true },
	{ username: 'sommarvikarie', role: 'Personal', active: false },
];

export function StaffPreview() {
	return (
		<div className='space-y-4'>
			<p className='text-xs text-text-secondary'>
				Exempeldata · Personallistan är inte ansluten ännu.
			</p>

			<div className='overflow-x-auto rounded-lg border border-border-strong'>
				<table className='w-full text-left text-sm'>
					<caption className='sr-only'>
						Designförslag för personallistan med exempelkonton
					</caption>

					<thead className='bg-bg-staff-workspace'>
						<tr>
							<th scope='col' className='px-4 py-3'>
								Användarnamn
							</th>
							<th scope='col' className='px-4 py-3'>
								Roll
							</th>
							<th scope='col' className='px-4 py-3'>
								Status
							</th>
							<th scope='col' className='px-4 py-3'>
								<span className='sr-only'>Åtgärder</span>
							</th>
						</tr>
					</thead>

					<tbody className='divide-y divide-border-subtle'>
						{exampleStaff.map((person) => (
							<tr key={person.username}>
								<td className='px-4 py-4 font-bold'>{person.username}</td>
								<td className='px-4 py-4'>{person.role}</td>
								<td className='px-4 py-4'>
									<span
										className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
											person.active
												? 'bg-status-ready/30'
												: 'bg-status-new-order/25'
										}`}>
										{person.active ? 'Aktiv' : 'Inaktiv'}
									</span>
								</td>
								<td className='px-4 py-4 text-right'>
									<button
										type='button'
										disabled
										title='Planerad funktion'
										className='rounded-md border border-border-strong
											bg-bg-surface px-3 py-1 text-xs font-bold'>
										Hantera
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
