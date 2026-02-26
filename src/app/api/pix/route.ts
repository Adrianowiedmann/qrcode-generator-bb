import { NextResponse } from 'next/server';
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const URL_TOKEN = 'https://172.24.176.1:9443/oauth2/token';
    const URL_PIX = 'https://172.24.176.1:8243/pix/1.0.0/gerar-cobranca';

    console.log(`Tentando conectar em: ${URL_TOKEN}`);

    const tokenResponse = await fetch(URL_TOKEN, {
    method: 'POST',
    headers: {
        'Authorization': 'Basic aWJ3ajRlemJraDl4TkZjS2oxWGJpYkU3VVF3YTp1TGZoS2JWX1BLZkNRM0VZdGFXYVA1QmNkNHdh',
        'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=password&username=admin&password=admin'
    });

    console.log("tokenResponde=")
    console.log(tokenResponse)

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

    console.log(payloadWSO2)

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