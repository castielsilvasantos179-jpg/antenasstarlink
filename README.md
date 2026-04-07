# 🛰️ Starlink Checkout — Sistema de Pagamento via PIX

Sistema completo de checkout para 3 produtos Starlink com integração à API AnubisPay e webhook de confirmação de pagamentos.

---

## 📦 Estrutura do Projeto

```
starlink-checkout/
├── server.js              # Servidor Express (importa rotas de API)
├── .env                   # Configurações e chaves de API
├── package.json
├── public/
│   ├── index.html         # Página de seleção de produtos
│   ├── checkout-g2.html   # Checkout Starlink G2 (R$ 699,90)
│   ├── checkout-mini.html # Checkout Starlink Mini (R$ 599,90)
│   └── checkout-g3case.html # Checkout Starlink G3 + Case (R$ 899,90)
├── api/
│   ├── routes.js          # Rotas de API para criar PIX e consultar transações
│   ├── webhook.js         # Endpoint de webhook para receber notificações
│   ├── create-pix.js      # Handler Vercel para criar PIX
│   └── transaction.js     # Handler Vercel para consultar transações
└── webhooks/
    ├── payments.log       # Log de todos os pagamentos recebidos
    └── {id}.json          # JSON completo de cada transação
```

---

## ⚙️ Configuração

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar as chaves da AnubisPay

Edite o arquivo `.env` com suas credenciais:

```env
PORT=3000
ANUBISPAY_PUBLIC_KEY=sua_public_key_aqui
ANUBISPAY_SECRET_KEY=sua_secret_key_aqui
ANUBISPAY_POSTBACK_URL=https://seu-dominio.com/webhook/payment
```

> **Onde encontrar as chaves:** Acesse o painel AnubisPay → Integrações → Chaves de API

### 3. Iniciar o servidor
```bash
node server.js
```

O servidor iniciará em `http://localhost:3000`

---

## 🌐 Páginas Disponíveis

| Página | URL | Produto | Preço |
|--------|-----|---------|-------|
| Seleção | `/` | Todos os produtos | — |
| Checkout G2 | `/checkout-g2.html` | Starlink G2 | R$ 699,90 |
| Checkout Mini | `/checkout-mini.html` | Starlink Mini | R$ 599,90 |
| Checkout G3+Case | `/checkout-g3case.html` | Starlink G3 + Case | R$ 899,90 |

---

## 📁 Arquivos de API

### `api/routes.js`
Contém as rotas de API para pagamentos (Express local):

- **`POST /api/create-pix`** — Cria uma transação PIX na AnubisPay
- **`GET /api/transaction/:id`** — Consulta o status de uma transação

### `api/webhook.js`
Contém o endpoint de webhook:

- **`POST /webhook`** — Recebe notificações da AnubisPay

### `api/create-pix.js` e `api/transaction.js`
Handlers Vercel para deploy serverless (compatibilidade com Vercel).

---

## 🔗 Endpoints da API

### `POST /api/create-pix`
Cria uma transação PIX na AnubisPay.

**Body:**
```json
{
  "amount": 69990,
  "customer": {
    "name": "João Silva",
    "email": "joao@email.com",
    "phone": "11999999999",
    "document": "12345678901"
  },
  "items": [
    {
      "title": "Starlink G2",
      "quantity": 1,
      "unitPrice": 69990,
      "tangible": true,
      "externalRef": "starlink-g2"
    }
  ],
  "shipping": {
    "street": "Av. Paulista",
    "street_number": "1000",
    "zip_code": "01310000",
    "neighborhood": "Bela Vista",
    "city": "São Paulo",
    "state": "SP"
  },
  "metadata": { "product": "starlink-g2" }
}
```

**Resposta de sucesso (200):**
```json
{
  "id": 123456,
  "amount": 69990,
  "paymentMethod": "pix",
  "status": "waiting_payment",
  "transactionId": 123456,
  "calculatedAmount": 69990,
  "pixCode": "00020126...",
  "pixQrCodeUrl": "https://pagamento.anubispay.com.br/pagar/abc123...",
  "pix": {
    "qrcode": "00020126...",
    "qr_code": "00020126...",
    "expirationDate": "2025-04-30"
  },
  "customer": { ... },
  "items": [ ... ],
  "createdAt": "2025-04-29T10:00:00.000Z"
}
```

**Resposta de erro:**
```json
{
  "error": "Chaves AnubisPay não configuradas. Edite o arquivo .env"
}
```

---

### `GET /api/transaction/:id`
Consulta o status de uma transação.

**Exemplo:**
```bash
curl http://localhost:3000/api/transaction/123456
```

**Resposta:**
```json
{
  "id": 123456,
  "amount": 69990,
  "paymentMethod": "pix",
  "status": "paid",
  "transactionId": 123456,
  "calculatedAmount": 69990,
  "pix": { ... },
  "customer": { ... },
  "items": [ ... ]
}
```

---

### `POST /webhook`
Endpoint para receber notificações da AnubisPay.

**Configure esta URL no painel AnubisPay ou no `.env` como `ANUBISPAY_POSTBACK_URL`.**

**Payload recebido:**
```json
{
  "type": "transaction",
  "url": "https://webhook.seu-dominio.com",
  "objectId": "123456",
  "data": {
    "id": 123456,
    "amount": 69990,
    "paymentMethod": "pix",
    "status": "paid",
    "paidAt": "2025-04-29T10:05:00.000Z",
    "customer": { ... },
    "items": [ ... ],
    "pix": { ... }
  }
}
```

**Status possíveis:**
| Status | Significado |
|--------|-------------|
| `waiting_payment` | Aguardando pagamento |
| `pending` | Em processo de confirmação |
| `approved` | Pagamento aprovado |
| `paid` | Pagamento confirmado ✅ |
| `refused` | Transação recusada |
| `refunded` | Estornado |
| `cancelled` | Transação cancelada |
| `chargeback` | Chargeback realizado |

**Resposta esperada:**
```json
{
  "received": true,
  "status": "paid"
}
```

---

## 📋 Funcionalidades

- ✅ **3 páginas de checkout** independentes para cada produto
- ✅ **Formulário completo** com nome, CPF, e-mail, telefone e endereço de entrega
- ✅ **Máscaras automáticas** para CPF, telefone e CEP
- ✅ **Busca de CEP** automática via ViaCEP
- ✅ **Validação de campos** antes do envio
- ✅ **Geração de QR Code PIX** com imagem e código copia-e-cola
- ✅ **Contagem regressiva** de 30 minutos para expiração
- ✅ **Polling automático** a cada 5 segundos para verificar pagamento
- ✅ **Tela de sucesso** ao confirmar pagamento
- ✅ **Webhook** para receber notificações da AnubisPay
- ✅ **Log de pagamentos** em arquivo e JSON individual por transação
- ✅ **Design responsivo** para mobile e desktop
- ✅ **Arquivos de API organizados** em pasta separada

---

## 🚀 Deploy em Produção

### Opção 1: Vercel (Recomendado)

1. Faça push do projeto para GitHub
2. Conecte o repositório no Vercel
3. Configure as variáveis de ambiente:
   - `ANUBISPAY_PUBLIC_KEY`
   - `ANUBISPAY_SECRET_KEY`
   - `ANUBISPAY_POSTBACK_URL`
4. Deploy automático

### Opção 2: Servidor VPS

1. Um servidor com Node.js (VPS, Railway, etc.)
2. Domínio com HTTPS (obrigatório para webhook)
3. Configurar `ANUBISPAY_POSTBACK_URL` com a URL pública do servidor

Exemplo com PM2:
```bash
npm install -g pm2
pm2 start server.js --name starlink-checkout
pm2 save
```

---

## 🔒 Segurança

- As chaves de API ficam apenas no servidor (arquivo `.env`)
- O frontend nunca acessa a API AnubisPay diretamente
- Todas as requisições passam pelo backend Node.js
- Nunca commite o arquivo `.env` no Git
- Logs de pagamento são salvos localmente para auditoria
- Valide sempre os webhooks recebidos

---

## 📞 Suporte

Documentação AnubisPay: https://app.anubispay.com.br/docs/intro/first-steps

---

## 📝 Exemplo de Integração com Banco de Dados

Para salvar os pedidos no banco de dados, edite o arquivo `api/webhook.js` na seção `case 'paid'`:

```javascript
case 'paid':
  console.log(`✅ PAGAMENTO CONFIRMADO - Transação: ${transactionId}`);
  
  // Exemplo com MongoDB
  const order = await Order.create({
    transactionId: transactionId,
    amount: amount,
    status: 'paid',
    paidAt: new Date(),
    customer: transactionData.customer,
    items: transactionData.items
  });
  
  // Enviar e-mail de confirmação
  await sendConfirmationEmail(order);
  
  // Gerar boleto de entrega
  await generateShippingLabel(order);
  
  break;
```

---

## 🔄 Migração de FreePay para AnubisPay

Se você estava usando FreePay Brasil anteriormente, aqui estão as principais mudanças:

| Aspecto | FreePay | AnubisPay |
|--------|---------|----------|
| **Endpoint** | `https://api.freepaybrasil.com/v1/payment-transaction/create` | `https://api.anubispay.com.br/v1/transactions` |
| **Variáveis** | `FREEPAY_PUBLIC_KEY` | `ANUBISPAY_PUBLIC_KEY` |
| **Payload** | `payment_method` (snake_case) | `paymentMethod` (camelCase) |
| **Resposta** | `data.pix.qr_code` | `pix.qrcode` |
| **Status** | `PAID`, `PENDING` | `paid`, `waiting_payment` |
| **Webhook** | Estrutura simples | Estrutura com `type`, `data` |

Todos os arquivos já foram atualizados para a nova plataforma!
