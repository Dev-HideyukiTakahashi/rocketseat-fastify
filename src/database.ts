import knex, { type Knex } from 'knex';
import { env } from './env/index.ts';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL env not found');
}

export const config: Knex.Config = {
  client: 'sqlite3',
  connection: {
    filename: env.DATABASE_URL,
  },
  useNullAsDefault: true,
  migrations: {
    extension: 'ts',
    directory: './database/migrations',
  },
};

export const knexConfig = knex(config);
