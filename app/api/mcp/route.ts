import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createSupportServer } from '@/lib/mcp';

export const runtime = 'nodejs';
const limit = 180;
let windowStart = 0;
let windowRequests = 0;

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  // Next can normalize the URL's loopback hostname. The HTTP Host retains the browser-facing address.
  const host = request.headers.get('host') ?? url.host;
  const forwarded = request.headers.get('x-forwarded-proto');
  const protocol = forwarded === 'https' ? 'https:' : forwarded === 'http' ? 'http:' : url.protocol;
  const fetchSite = request.headers.get('sec-fetch-site');
  if (origin && (origin !== `${protocol}//${host}` || (fetchSite && fetchSite !== 'same-origin'))) {
    return Response.json({ error: 'This endpoint only accepts same-origin browser requests.' }, { status: 403 });
  }
  const now = Date.now();
  if (now - windowStart >= 60_000) {
    windowStart = now;
    windowRequests = 0;
  }
  windowRequests += 1;
  if (windowRequests > limit) {
    return Response.json({ error: 'Tool request limit reached. Try again shortly.' }, {
      status: 429, headers: { 'Retry-After': String(Math.ceil((60_000 - (now - windowStart)) / 1000)) },
    });
  }
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 16_384,
  });
  const server = createSupportServer();
  try {
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } finally {
    await server.close();
  }
}

function noStream() {
  return Response.json({ error: 'Use POST for stateless Streamable HTTP.' }, { status: 405, headers: { Allow: 'POST' } });
}

export const GET = noStream;
export const DELETE = noStream;
