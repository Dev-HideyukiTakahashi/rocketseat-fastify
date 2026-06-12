import { FastifyInstance } from 'fastify';
import { knexConfig as knex } from '../database.ts';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { checkSessionIdExists } from '../middlewares/check-session-id-exists.ts';

export async function transactionsRoutes(app: FastifyInstance) {
  // NEW TRANSACTION
  app.post('/', async (request, reply) => {
    const bodySchema = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit']),
    });

    const { title, amount, type } = bodySchema.parse(request.body);

    let sessionId = request.cookies.sessionId;

    if (!sessionId) {
      sessionId = randomUUID();

      reply.cookie('sessionId', sessionId, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
    }

    await knex('transactions').insert({
      id: randomUUID(),
      title,
      amount: type === 'credit' ? amount : amount * -1,
      session_id: sessionId,
    });

    return reply.status(201).send();
  });

  // ALL TRANSACTIONS
  app.get('/', { preHandler: [checkSessionIdExists] }, async request => {
    const { sessionId } = request.cookies;

    const transactions = await knex('transactions').where('session_id', sessionId).select();

    return { transactions };
  });

  // DETAIL TRANSACTION
  app.get('/:id', { preHandler: [checkSessionIdExists] }, async request => {
    const paramsSchema = z.object({
      id: z.uuid(),
    });

    const { id } = paramsSchema.parse(request.params);
    const { sessionId } = request.cookies;

    const transaction = await knex('transactions')
      .where('id', id)
      .andWhere('session_id', sessionId)
      .first();

    return { transaction };
  });

  // SUMMARY
  app.get('/summary', { preHandler: [checkSessionIdExists] }, async request => {
    const { sessionId } = request.cookies;

    const summary = await knex('transactions')
      .where('session_id', sessionId)
      .sum('amount', { as: 'amount' })
      .first();

    return { summary };
  });
}
