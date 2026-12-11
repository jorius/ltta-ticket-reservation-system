// packages
import mongoose from 'mongoose';

export async function main(connectionString: string | undefined) {
  if (!connectionString) {
    throw new Error('MongoDB URL is missing!');
  }

  await mongoose.connect(connectionString);
}
