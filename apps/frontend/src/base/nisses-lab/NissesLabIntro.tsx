import NisseFace from '../../assets/images/nisse-face.png';

export function NissesLabIntro() {
	return (
		<>
			<h2
				id='nisses-lab-title'
				className='font-alfa-slab-one text-3xl text-brand-primary'>
				Nisses korvlabb
			</h2>

			<div className='my-6 flex items-center gap-5'>
				<img
					src={NisseFace}
					alt=''
					className='h-24 w-24 shrink-0 object-contain'
				/>

				<p className='font-kalam text-2xl'>Du önskar. Jag väljer.</p>
			</div>
		</>
	);
}
