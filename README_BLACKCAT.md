# 🚀 Migração para AnubisPay Concluída

A integração com a BlackCatPay foi removida e substituída pela **AnubisPay**.

## 🔧 Ação Necessária: Configurar Variáveis de Ambiente no Vercel

Para que o checkout funcione, você precisa atualizar as variáveis de ambiente no painel do Vercel (**Settings > Environment Variables**):

1.  **Remova** as variáveis antigas da BlackCatPay (opcional, mas recomendado para limpeza):
    - `BLACKCAT_API_KEY`
    - `BLACKCAT_POSTBACK_URL`

2.  **Adicione** as seguintes novas variáveis:

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `ANUBISPAY_PUBLIC_KEY` | Sua chave pública da AnubisPay | `sua_public_key_aqui` |
| `ANUBISPAY_SECRET_KEY` | Sua chave secreta da AnubisPay | `sua_secret_key_aqui` |
| `ANUBISPAY_POSTBACK_URL` | URL para receber notificações de pagamento (opcional) | `https://seu-dominio.vercel.app/api/webhook` |

### Como obter suas chaves de API:
1. Acesse o dashboard da [AnubisPay](https://app.anubispay.com.br/).
2. Vá em **Integrações** no menu lateral.
3. Copie sua **Chave Pública** e sua **Chave Secreta**.

## ✅ O que foi alterado:
- **Backend (`api/create-pix.js`):** Agora envia os dados no formato exigido pela AnubisPay (autenticação Basic com `publicKey:secretKey`, endpoint `POST /v1/transactions`).
- **Backend (`api/transaction.js`):** Consulta o status usando o endpoint da AnubisPay (`GET /v1/transactions/{id}`).
- **Backend (`api/routes.js`):** Já estava integrado com AnubisPay (sem alterações).
- **Backend (`api/webhook.js`):** Já estava configurado para receber postbacks da AnubisPay (sem alterações).
- **Roteamento (`vercel.json`):** Mantido o rewrite para garantir que o polling de status continue funcionando sem erros de 404.

## 📋 Estrutura da Resposta AnubisPay (PIX)

Ao criar uma transação PIX, a AnubisPay retorna:

```json
{
  "id": 123456,
  "amount": 15000,
  "status": "waiting_payment",
  "paymentMethod": "pix",
  "pix": {
    "qrcode": "00020101...",
    "expirationDate": "2025-04-30",
    "end2EndId": null,
    "receiptUrl": null
  }
}
```

Os campos de compatibilidade adicionados automaticamente pelo backend:
- `transactionId` → igual ao `id`
- `pixCode` → igual ao `pix.qrcode`
- `pixQrCodeUrl` → URL do QR Code gerado via qrserver.com

---
*Dica: Após adicionar as variáveis no Vercel, lembre-se de fazer um novo **Redeploy** para que as alterações entrem em vigor.*
