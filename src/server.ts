import fastify from 'fastify';

import { env } from './env/index.ts';
import { transactionsRoutes } from './routes/transactions.routes.ts';
import cookie from '@fastify/cookie';

const app = fastify();

app.register(cookie);

// ROUTES
app.register(transactionsRoutes, {
  prefix: 'transactions',
});

app
  .listen({
    port: env.PORT,
  })
  .then(() => console.log('HTTP Server Running at port:', env.PORT));
