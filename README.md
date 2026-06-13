# 🚀 Fastify

## 1. Diferenças Fundamentais: Express vs Fastify

| Característica        | Express                 | Fastify                      |
| :-------------------- | :---------------------- | :--------------------------- |
| **Performance**       | Boa                     | Altíssima (Low overhead)     |
| **Arquitetura**       | Middleware-based        | Plugin-based (Encapsulado)   |
| **Schema Validation** | Libs externas (ex: Joi) | Nativo (ou via Zod)          |
| **Async/Await**       | Requer lib externa      | Nativo e otimizado           |
| **Logs**              | Pinos (externo)         | Pino (nativo e performático) |

---

## 2. O Conceito de Plugins (`app.register`)

Diferente do Express, onde usamos `app.use()`, no Fastify usamos `app.register()`. O Fastify cria um **contexto encapsulado**.

- **Encapsulamento:** Tudo que é definido dentro de um plugin não vaza para fora. Isso evita poluição global e conflitos.
- **Prefixos:** O uso de `prefix` organiza suas rotas automaticamente sem precisar repetir o nome nas definições internas.

```typescript
app.register(transactionsRoutes, {
  prefix: 'transactions',
});
```

---

## 3. Guia Rápido: Rotas e Validação

No Fastify, não use res.json().
Apenas return { data }.
O Fastify serializa o objeto automaticamente para você.

```typescript
export async function transactionsRoutes(app: FastifyInstance) {
  // A tipagem 'FastifyInstance' garante acesso a todos os métodos

  app.post('/', async (request, reply) => {
    // Validação com Zod
    const bodySchema = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit']),
    });

    const { title, amount, type } = bodySchema.parse(request.body);

    // Salva em algum banco de dados

    // Retorno: Use reply para status ou apenas return para objetos
    return reply.status(201).send();
  });
}
```

## 4. Cookies no Fastify

O @fastify/cookie é a forma oficial de lidar com cookies. Ele é um plugin de alta performance.

Instalação:

```bash
npm install @fastify/cookie
```

Configuração:

```typescript
import cookie from '@fastify/cookie';

const app = fastify();
app.register(cookie);
```

```typescript
// Setando um cookie
reply.cookie('sessionId', 'valor-do-id', {
path: '/',
maxAge: 60 _ 60 _ 24 \* 7, // 7 dias
});

// Lendo um cookie
const sessionId = request.cookies.sessionId; 5.

```

## 5. O conceito de `preHandler` (Middlewares)

No Fastify, o `preHandler` é um **Hook** (gancho) que é executado exatamente **antes** do manipulador da sua rota. É o local ideal para checar permissões, validar sessões ou preparar dados.

### Principais características:

- **Execução seletiva:** Diferente do Express, onde muitas vezes registramos um middleware para a aplicação inteira com `app.use()`, no Fastify você pode aplicar um `preHandler` em **rotas específicas**, em **grupos de rotas** (plugins) ou **globalmente**.
- **Array de Hooks:** Você pode passar um array de funções `[check1, check2]` que serão executadas em ordem. Se qualquer uma falhar (enviar uma resposta), a cadeia é interrompida e a rota final **não** é executada.

### Exemplo de implementação:

```typescript
// Middleware/Hook definido separadamente
export async function checkSessionIdExists(request: FastifyRequest, reply: FastifyReply) {
  const sessionId = request.cookies.sessionId;

  if (!sessionId) {
    // Se não houver cookie, interrompemos a requisição aqui
    return reply.status(401).send({ error: 'Unauthorized' });
  }
}

// Aplicação seletiva na rota
app.get('/', { preHandler: [checkSessionIdExists] }, async request => {
  // Esta parte só roda se o preHandler passar
  const { sessionId } = request.cookies;
  const transactions = await knex('transactions').where('session_id', sessionId).select();
  return { transactions };
});
```

#### Dica

Se você tiver um conjunto de rotas onde todas precisam da mesma verificação, em vez de repetir o preHandler em todas, registre o hook no nível do plugin:

```TypeScript
// Aplicando para todas as rotas deste plugin
export async function transactionsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', checkSessionIdExists);

  app.get('/', async (request, reply) => { /* ... */ });
  app.get('/:id', async (request, reply) => { /* ... */ });
}
```

```TypeScript
// Aplicando para todas as rotas deste plugin
app.register(transactionsRoutes, {
  prefix: 'transactions',
  // O Fastify vai rodar isso antes de qualquer rota dentro de transactionsRoutes
  preHandler: [checkSessionIdExists]
});
```

## 📦 Build, Produção e Deploy

Para transformar seu código TypeScript em uma aplicação pronta para rodar em servidores (como Render, Railway ou VPS), utilizamos um processo de **Build**.

### 1. Ferramenta de Build: `tsup`

Utilizamos o `tsup` (baseado em `esbuild`) por ser um dos bundlers mais rápidos do mercado atual, essencial para um ciclo de feedback rápido.

**Instalação:**

```bash
npm install tsup -D
```

**Configuração (package.json):**

```JSON
"scripts": {
  "build": "tsup src -d build --external knex"
}
```

Dica: Use --external knex para não empacotar o Knex e evitar erros de resolução, e -d define a pasta de saída.

Build de Produção:

```Bash
npm run build
```

---
