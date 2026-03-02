import { NextResponse } from 'next/server';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const URL_TOKEN = process.env.WSO2_TOKEN_URL!;
    const URL_PIX = process.env.WSO2_PIX_URL!;

    const basicAuth = Buffer
      .from(`${process.env.WSO2_CONSUMER_KEY}:${process.env.WSO2_CONSUMER_SECRET}`)
      .toString('base64');

    const tokenResponse = await fetch(URL_TOKEN, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: process.env.WSO2_GRANT_TYPE!,
        username: process.env.WSO2_USERNAME!,
        password: process.env.WSO2_PASSWORD!,
      }).toString(),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('Erro ao obter Token:', tokenData);
      return NextResponse.json({ error: 'Falha na autenticação com WSO2' }, { status: 401 });
    }

    const accessToken = tokenData.access_token;

    const payloadWSO2 = {
      calendario: { expiracao: parseInt(body.expiracao) * 3600 },
      valor: { original: body.valor},
      chave: body.chavePix,
      solicitacaoPagador: "Gerador QRCODE"
    };

    const pixResponse = await fetch(URL_PIX, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payloadWSO2),
    });

    const pixData = await pixResponse.json();

    if (!pixResponse.ok) {
      console.error('Erro na API de Pix:', pixData);
      return NextResponse.json({ error: 'Erro ao gerar Pix no Gateway' }, { status: pixResponse.status });
    }

    return NextResponse.json({ qrcode: pixData.pixCopiaECola });

  } catch (error: any) {
    console.error('ERRO DETALHADO:', error.cause || error); 
    return NextResponse.json({ message: error.message, cause: error.cause }, { status: 500 });
  }
}