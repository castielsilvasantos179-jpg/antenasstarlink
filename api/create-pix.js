/**
 * api/create-pix.js
 * Função Serverless para Vercel - Cria transação PIX na AnubisPay
 * Corrigida com formatação rigorosa de campos.
 */

module.exports = async (req, res) => {
  // Apenas POST é permitido
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const body = req.body || {};
    console.log('[create-pix] Recebido payload:', JSON.stringify(body));

    const publicKey = process.env.ANUBISPAY_PUBLIC_KEY;
    const secretKey = process.env.ANUBISPAY_SECRET_KEY;

    if (!publicKey || !secretKey) {
      console.error('[create-pix] Erro: ANUBISPAY_PUBLIC_KEY ou ANUBISPAY_SECRET_KEY não configuradas no Vercel.');
      return res.status(500).json({
        error: 'Chaves AnubisPay não configuradas. Configure as variáveis de ambiente ANUBISPAY_PUBLIC_KEY e ANUBISPAY_SECRET_KEY no Vercel.'
      });
    }

    // Autenticação Basic (publicKey:secretKey em Base64)
    const auth = 'Basic ' + Buffer.from(`${publicKey}:${secretKey}`).toString('base64');

    // Normalizar CPF (apenas números, 11 dígitos)
    const cpfRaw = body.customer?.document || '';
    const cpfDigits = String(cpfRaw).replace(/\D/g, '');

    // Normalizar telefone (AnubisPay espera 11 dígitos: 11999999999)
    let phoneRaw = body.customer?.phone || '';
    let phoneDigits = String(phoneRaw).replace(/\D/g, '');

    // Se começar com 55 e tiver 13 dígitos, remove o código do país
    if (phoneDigits.length === 13 && phoneDigits.startsWith('55')) {
      phoneDigits = phoneDigits.substring(2);
    }
    // Se tiver 10 dígitos (fixo), a AnubisPay pode reclamar se esperar 11, mas vamos manter o que o usuário digitou
    // O formato esperado é DDD + Número (ex: 11988887777)

    // Mapear itens para o formato AnubisPay
    const items = (body.items || []).map(item => ({
      title: (item.name || item.title || 'Produto Starlink').substring(0, 255),
      quantity: Math.max(1, parseInt(item.quantity) || 1),
      unitPrice: Math.max(1, Math.round(parseFloat(item.unit_price || item.unitPrice) || 0)),
      tangible: true,
      externalRef: String(item.externalRef || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`)
    }));

    // Se não houver itens no body, cria um item padrão baseado no valor total
    if (items.length === 0 && body.amount) {
      items.push({
        title: 'Produto Starlink',
        quantity: 1,
        unitPrice: Math.max(1, Math.round(parseFloat(body.amount))),
        tangible: true,
        externalRef: `item-${Date.now()}`
      });
    }

    // Garantir que o amount total seja a soma dos itens
    const totalAmount = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    // Montar payload AnubisPay
    const anubisPayload = {
      amount: totalAmount, // em centavos
      paymentMethod: 'pix',
      postbackUrl: process.env.ANUBISPAY_POSTBACK_URL || `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers.host}/api/webhook`,
      customer: {
        name: (body.customer?.name || 'Cliente').trim().substring(0, 255),
        email: (body.customer?.email || 'contato@email.com').trim().substring(0, 255),
        phone: phoneDigits,
        document: {
          number: cpfDigits,
          type: cpfDigits.length > 11 ? 'cnpj' : 'cpf'
        }
      },
      items: items,
      shipping: {
        fee: 0,
        address: {
          street: (body.shipping?.street || 'Rua não informada').trim().substring(0, 255),
          streetNumber: String(body.shipping?.street_number || body.shipping?.streetNumber || 'S/N').trim().substring(0, 20),
          complement: (body.shipping?.complement || '').trim().substring(0, 255),
          neighborhood: (body.shipping?.neighborhood || 'Bairro').trim().substring(0, 255),
          city: (body.shipping?.city || 'Cidade').trim().substring(0, 255),
          state: (body.shipping?.state || 'SP').replace(/[^A-Z]/gi, '').substring(0, 2).toUpperCase(),
          zipCode: (body.shipping?.zip_code || body.shipping?.zipCode || '').replace(/\D/g, '').substring(0, 8),
          country: 'BR'
        }
      },
      pix: {
        expiresInDays: 1
      },
      metadata: body.metadata ? JSON.stringify(body.metadata) : JSON.stringify({ product: 'Starlink' }),
      externalRef: String(body.externalRef || `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`)
    };

    console.log('[create-pix] Enviando para AnubisPay:', JSON.stringify(anubisPayload));

    const response = await fetch('https://api.anubispay.com.br/v1/transactions', {
      method: 'POST',
      headers: {
        'Authorization': auth,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(anubisPayload)
    });

    const text = await response.text();
    console.log('[create-pix] Resposta AnubisPay Status:', response.status);

    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      console.error('[create-pix] Falha ao parsear resposta JSON:', text);
      json = { error: 'Resposta inválida da AnubisPay', raw: text };
    }

    if (!response.ok) {
      console.error('[create-pix] Erro na API AnubisPay:', JSON.stringify(json));
      return res.status(response.status).json({
        error: json.message || json.error || 'Erro na API de pagamento',
        details: json.errors || json,
        status: response.status
      });
    }

    // Normalizar resposta de SUCESSO para o frontend
    const pixObj = json.pix || {};

    // Normalizar status
    if (json.status === 'paid' || json.status === 'approved') {
      json.status = 'PAID';
    }

    // Adicionar campos de compatibilidade para o frontend
    const responseData = {
      ...json,
      transactionId: json.id,
      calculatedAmount: json.amount,
      pixCode: pixObj.qrcode || null,
      pixQrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pixObj.qrcode || '')}`,
      pix: {
        ...pixObj,
        qr_code: pixObj.qrcode,
        qr_code_url: json.secureUrl || null
      }
    };

    return res.status(200).json(responseData);

  } catch (err) {
    console.error('[create-pix] Erro crítico no servidor:', err);
    return res.status(500).json({
      error: 'Erro interno ao processar pagamento',
      detail: err.message
    });
  }
};
