import 'dotenv/config';
import request from 'supertest';
import { app } from '../src/app.ts';
import { execSync } from 'node:child_process';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

describe('Transactions routes', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  // executa comandos do terminal antes de cada teste
  // redefine o banco para um estado limpo e reaplica as migrações, garantindo isolamento entre os testes
  beforeEach(() => {
    execSync('npm run knex migrate:rollback --all');
    execSync('npm run knex migrate:latest');
  });

  // CREATE TRANSACTION
  it('should be able to create a new transaction', async () => {
    const response = await request(app.server).post('/transactions').send({
      title: 'New transaction',
      amount: 5000,
      type: 'credit',
    });

    expect(response.statusCode).toEqual(201);
  });

  // LIST ALL TRANSACTIONS
  it('should be able to list all transactions', async () => {
    const createTransactionResponse = await request(app.server).post('/transactions').send({
      title: 'New transaction',
      amount: 5000,
      type: 'credit',
    });

    const cookies = createTransactionResponse.get('Set-Cookie');

    const response = await request(app.server).get('/transactions').set('Cookie', cookies!);

    expect(response.statusCode).toEqual(200);
    expect(response.body.transactions).toEqual([
      expect.objectContaining({
        id: expect.any(String),
        title: 'New transaction',
        amount: 5000,
      }),
    ]);
  });

  // DETAILS TRANSACTION
  it('should be able to get a specific transaction', async () => {
    const createTransactionResponse = await request(app.server).post('/transactions').send({
      title: 'New transaction',
      amount: 5000,
      type: 'credit',
    });

    const cookies = createTransactionResponse.get('Set-Cookie');

    const listTransactionResponse = await request(app.server)
      .get('/transactions')
      .set('Cookie', cookies!);

    const transactionId = listTransactionResponse.body.transactions[0].id;

    const response = await request(app.server)
      .get(`/transactions/${transactionId}`)
      .set('Cookie', cookies!);

    expect(response.statusCode).toEqual(200);
    expect(response.body.transaction).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        title: 'New transaction',
        amount: 5000,
      }),
    );
  });

  // SUMMARY TRANSACTION
  it('should be able to get the summary', async () => {
    const createTransactionResponse = await request(app.server).post('/transactions').send({
      title: 'Credit transaction',
      amount: 5000,
      type: 'credit',
    });

    const cookies = createTransactionResponse.get('Set-Cookie');

    await request(app.server).post('/transactions').set('Cookie', cookies!).send({
      title: 'Debit transaction',
      amount: 2000,
      type: 'debit',
    });

    const response = await request(app.server).get('/transactions/summary').set('Cookie', cookies!);

    expect(response.statusCode).toEqual(200);
    expect(response.body.summary).toEqual({
      amount: 3000,
    });
  });
});
