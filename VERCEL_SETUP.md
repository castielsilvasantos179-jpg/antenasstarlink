# 🚀 Deploy no Vercel — Starlink Checkout com AnubisPay

Este projeto está otimizado para funcionar no **Vercel** com funções serverless e integração com **AnubisPay**.

---

## 📋 Pré-requisitos

- Conta no [Vercel](https://vercel.com)
- Repositório no GitHub, GitLab ou Bitbucket
- Chaves de API da [AnubisPay](https://app.anubispay.com.br)

---

## 🔧 Passo 1: Preparar o Repositório

1. **Crie um repositório** no GitHub (ou GitLab/Bitbucket)
2. **Faça upload** dos arquivos do projeto
3. **Certifique-se** de que o arquivo `.env` **NÃO está commitado** (adicione ao `.gitignore`)

```bash
# .gitignore
node_modules/
.env
.env.local
webhooks/*.json
webhooks/*.log
```

---

## 🌐 Passo 2: Conectar ao Vercel

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Clique em **"Import Git Repository"**
3. Selecione seu repositório
4. Clique em **"Import"**

---

## 🔐 Passo 3: Configurar Variáveis de Ambiente (IMPORTANTE!)

No painel do Vercel, vá para **Settings → Environment Variables** e adicione estas variáveis:

| Variável | Valor | Exemplo |
|----------|-------|---------|
| `ANUBISPAY_PUBLIC_KEY` | Sua chave pública da AnubisPay | `pk_live_abc123...` |
| `ANUBISPAY_SECRET_KEY` | Sua chave secreta da AnubisPay | `sk_live_xyz789...` |
| `ANUBISPAY_POSTBACK_URL` | URL do webhook | `https://seu-projeto.vercel.app/api/webhook` |

### Como obter as chaves:

1. Acesse [AnubisPay Dashboard](https://app.anubispay.com.br)
2. Vá em **Integrações** → **Chaves de API**
3. Copie a **Chave Pública** e **Chave Secreta**

**⚠️ IMPORTANTE:** 
- **NÃO use** `@` antes do nome das variáveis
- **NÃO crie** "Secrets" — use apenas "Environment Variables"
- Após adicionar, clique em **"Save"**

---

## ✅ Passo 4: Deploy

1. Clique em **"Deploy"**
2. Aguarde o build completar (deve levar 1-2 minutos)
3. Seu site estará disponível em `https://seu-projeto.vercel.app`

---

## 🔗 Configurar Webhook na AnubisPay

1. Acesse [AnubisPay Dashboard](https://app.anubispay.com.br)
2. Vá em **Integrações** → **Webhooks**
3. Adicione a URL: `https://seu-projeto.vercel.app/api/webhook`
4. Selecione os eventos: `transaction.paid`, `transaction.refused`, `transaction.pending`
5. Salve

---

## 📁 Estrutura de Pastas para Vercel

```
starlink-checkout/
├── public/                 # Arquivos estáticos (HTML, CSS, JS)
│   ├── index.html
│   ├── checkout-g2.html
│   ├── checkout-mini.html
│   └── checkout-g3case.html
├── api/                    # Funções serverless
│   ├── create-pix.js       # POST /api/create-pix
│   ├── transaction.js      # GET /api/transaction?id=...
│   └── webhook.js          # POST /api/webhook
├── vercel.json             # Configuração do Vercel (opcional)
├── package.json
├── .env                    # Variáveis de ambiente (não commitar!)
└── README.md
```

---

## 🧪 Testar Localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor local
npm run dev

# Acessar em http://localhost:3000
```

---

## 🔗 URLs dos Endpoints

Após o deploy, seus endpoints estarão disponíveis em:

| Endpoint | URL |
|----------|-----|
| Criar PIX | `https://seu-projeto.vercel.app/api/create-pix` |
| Consultar Transação | `https://seu-projeto.vercel.app/api/transaction?id=123` |
| Webhook | `https://seu-projeto.vercel.app/api/webhook` |

---

## ✅ Verificar o Deploy

### Testar o endpoint de criação de PIX

```bash
curl -X POST https://seu-projeto.vercel.app/api/create-pix \
  -H "Content-Type: application/json" \
  -d '{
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
    }
  }'
```

Resposta esperada:
```json
{
  "id": 123456,
  "amount": 69990,
  "paymentMethod": "pix",
  "status": "waiting_payment",
  "pixCode": "00020126...",
  "pix": {
    "qrcode": "00020126..."
  }
}
```

---

## 🐛 Troubleshooting

### Erro: "Chaves AnubisPay não configuradas"

**Solução:** 
- Vá para **Settings → Environment Variables**
- Confirme que `ANUBISPAY_PUBLIC_KEY` e `ANUBISPAY_SECRET_KEY` estão presentes
- Faça um novo deploy

### Erro 404 em `/api/create-pix`

**Solução:** 
- Certifique-se de que o arquivo `api/create-pix.js` existe
- Verifique se está usando `module.exports` (não `export default`)
- Faça um novo deploy

### Erro de CORS

**Solução:** O Vercel automaticamente configura CORS. Se persistir:
- Verifique se a URL do webhook está correta
- Teste com `curl` ou Postman

### Variáveis de ambiente não carregam

**Solução:**
- Vá para **Settings → Environment Variables**
- Verifique se as chaves estão corretas
- Faça um novo deploy após adicionar

### Webhook não está recebendo notificações

**Solução:**
1. Confirme que a URL do webhook está correta em AnubisPay
2. Verifique os logs no Vercel para erros
3. Teste manualmente com `curl` para confirmar que o endpoint responde

---

## 📊 Monitorar Logs

No painel do Vercel:
1. Vá para **Deployments**
2. Clique no deployment ativo
3. Vá para **Logs** para ver erros em tempo real
4. Procure por `[create-pix]` ou `[webhook]` para ver as requisições

---

## 🔄 Atualizar o Projeto

Após fazer mudanças:
```bash
git add .
git commit -m "Atualizar checkout"
git push
```

O Vercel automaticamente fará o deploy da nova versão!

---

## 🔄 Migração de FreePay para AnubisPay

Se você estava usando FreePay Brasil anteriormente:

1. **Atualizar variáveis de ambiente:**
   - Remova: `FREEPAY_PUBLIC_KEY`, `FREEPAY_SECRET_KEY`, `FREEPAY_POSTBACK_URL`
   - Adicione: `ANUBISPAY_PUBLIC_KEY`, `ANUBISPAY_SECRET_KEY`, `ANUBISPAY_POSTBACK_URL`

2. **Atualizar webhook:**
   - Remova a URL antiga do webhook em FreePay
   - Adicione a nova URL em AnubisPay

3. **Fazer novo deploy:**
   - Clique em **Redeploy** no Vercel para aplicar as mudanças

---

## 📞 Suporte

- Documentação AnubisPay: https://app.anubispay.com.br/docs
- Documentação Vercel: https://vercel.com/docs
- Issues: Abra uma issue no repositório GitHub

---

## 🎉 Pronto!

Seu Starlink Checkout está rodando no Vercel com AnubisPay! 🚀

Acesse: `https://seu-projeto.vercel.app`
