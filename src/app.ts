import 'dotenv/config';
import fastify from 'fastify';

import { transactionsRoutes } from './routes/transactions.routes.ts';
import cookie from '@fastify/cookie';

export const app = fastify();

app.register(cookie);

// ROUTES
app.register(transactionsRoutes, {
  prefix: 'transactions',
});
