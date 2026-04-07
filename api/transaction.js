/**
 * api/transaction.js
 * Função Serverless para Vercel - Consulta status de transação PIX na AnubisPay
 */

module.exports = async (req, res) => {
  // Apenas GET é permitido
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    // Tenta obter o ID da query string ou do path (dependendo de como o Vercel roteia)
    let id = req.query.id;

    if (!id) {
      return res.status(400).json({ error: 'ID da transação não fornecido' });
    }

    const publicKey = process.env.ANUBISPAY_PUBLIC_KEY;
    const secretKey = process.env.ANUBISPAY_SECRET_KEY;

    if (!publicKey || !secretKey) {
      return res.status(500).json({ error: 'Chaves AnubisPay não configuradas no servidor' });
    }

    // Autenticação Basic (publicKey:secretKey em Base64)
    const auth = 'Basic ' + Buffer.from(`${publicKey}:${secretKey}`).toString('base64');

    // AnubisPay: GET /v1/transactions/{id}
    const response = await fetch(`https://api.anubispay.com.br/v1/transactions/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': auth,
        'Accept': 'application/json'
      }
    });

    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      json = { error: 'Resposta inválida da AnubisPay', raw: text };
    }

    if (!response.ok) {
      return res.status(response.status).json(json);
    }

    // Normalizar resposta para o frontend
    // AnubisPay status: waiting_payment, pending, approved, paid, refused, refunded, cancelled, chargeback
    if (json.status === 'paid' || json.status === 'approved') {
      json.status = 'PAID';
    }

    const pixObj = json.pix || {};

    // Adicionar campos de compatibilidade para o frontend
    if (!json.transactionId) json.transactionId = json.id;
    if (!json.calculatedAmount) json.calculatedAmount = json.amount;
    if (!json.pixCode) json.pixCode = pixObj.qrcode || null;
    if (!json.pixQrCodeUrl) {
      json.pixQrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pixObj.qrcode || '')}`;
    }

    // Manter estrutura original do PIX também
    if (pixObj && !pixObj.qr_code) pixObj.qr_code = pixObj.qrcode;
    if (pixObj && !pixObj.qr_code_url) pixObj.qr_code_url = json.secureUrl;

    return res.status(200).json(json);

  } catch (err) {
    console.error('[transaction] Erro:', err);
    return res.status(500).json({
      error: 'Erro ao consultar transação',
      detail: err.message
    });
  }
};
