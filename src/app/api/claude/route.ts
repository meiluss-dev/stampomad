import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const userKey = request.headers.get('x-api-key');
  const appKey = process.env.ANTHROPIC_API_KEY;
  const apiKey = userKey || appKey;
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing API key' }, { status: 400 });
  }

  // Anthropic rejects unknown fields, so never forward a key sent in the body.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { apiKey: _ignored, ...body } = await request.json();

  const call = (key: string) => fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  let response = await call(apiKey);
  // A saved personal key that is wrong or revoked falls back to the app's key.
  if (response.status === 401 && userKey && appKey && userKey !== appKey) {
    response = await call(appKey);
  }

  if (body.stream) {
    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  }

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
