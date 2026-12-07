import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/user.model';

const run = async () => {
	try {
		const connectionString = process.env.CONNECTION_STRING;

		if (!connectionString) {
			throw new Error('CONNECTION_STRING saknas');
		}

		await mongoose.connect(connectionString);

		const result = await User.updateMany(
			{ isActive: { $exists: false } },
			{ $set: { isActive: true } },
		);

		console.log(`Uppdatera konton: ${result.modifiedCount}`);

		const remaining = await User.countDocuments({
			isActive: { $exists: false },
		});

		console.log(`Konton som fortfarande saknar isActive: ${remaining}`);
	} catch {
		console.error('Uppdateringen misslyckades.');
		process.exitCode = 1;
	} finally {
		await mongoose.disconnect();
	}
};

await run();
