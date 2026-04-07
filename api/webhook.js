/**
 * api/webhook.js
 * Função Serverless para Vercel - Recebe notificações de pagamento da AnubisPay
 */

module.exports = async (req, res) => {
  // Apenas POST é permitido
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const payload = req.body;
    const timestamp = new Date().toISOString();

    console.log(`[webhook] ${timestamp} - Recebido:`, JSON.stringify(payload));

    // AnubisPay envia a transação completa no payload
    // Estrutura: { type: 'transaction', url: '...', objectId: '...', data: { ... } }
    const transactionData = payload.data || payload;
    const status = transactionData.status || payload.status;
    const transactionId = transactionData.id || payload.id;
    const amount = transactionData.amount || payload.amount;

    // Processar status
    switch (status) {
      case 'paid':
      case 'approved':
        console.log(`[webhook] ✅ PAGAMENTO CONFIRMADO - Transação: ${transactionId}, Valor: R$${(amount / 100).toFixed(2)}`);
        // TODO: Aqui você pode:
        // - Atualizar banco de dados
        // - Enviar e-mail de confirmação
        // - Gerar boleto de entrega
        // - Registrar no sistema de gestão
        break;
      
      case 'waiting_payment':
      case 'pending':
        console.log(`[webhook] ⏳ Aguardando pagamento - Transação: ${transactionId}`);
        break;
      
      case 'refused':
        console.log(`[webhook] ❌ Transação recusada - Transação: ${transactionId}`);
        break;
      
      case 'refunded':
        console.log(`[webhook] 🔄 Transação estornada - Transação: ${transactionId}`);
        break;
      
      case 'cancelled':
        console.log(`[webhook] ⛔ Transação cancelada - Transação: ${transactionId}`);
        break;
      
      case 'chargeback':
        console.log(`[webhook] 🔙 Chargeback realizado - Transação: ${transactionId}`);
        break;
      
      default:
        console.log(`[webhook] Status desconhecido: ${status} - Transação: ${transactionId}`);
    }

    return res.status(200).json({ received: true, status: status });
  } catch (err) {
    console.error('[webhook] Erro:', err);
    return res.status(500).json({ error: 'Erro ao processar webhook' });
  }
};
