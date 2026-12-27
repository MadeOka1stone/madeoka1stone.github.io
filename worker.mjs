export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/_click') {
      if (request.method !== 'POST') return new Response(null, { status: 405 });
      if (request.headers.get('Origin') !== url.origin || url.search) {
        return new Response(null, { status: 403 });
      }
      const length = Number(request.headers.get('Content-Length'));
      if (!Number.isInteger(length) || length < 1 || length > 24) {
        return new Response(null, { status: 400 });
      }
      const event = await request.text();
      if (!/^(?:cv:(?:id|en):link|(?:email|whatsapp):(?:id|en):(?:link|form))$/.test(event)) {
        return new Response(null, { status: 400 });
      }
      console.log('portfolio_click', event);
      return new Response(null, { status: 204 });
    }
    if (url.hostname === 'deoka-web-portfolio.deoka-kostara.workers.dev') {
      url.protocol = 'https:';
      url.host = 'madeoka1stone.com';
      url.port = '';
      if (url.pathname === '/en') url.pathname = '/en/';
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
