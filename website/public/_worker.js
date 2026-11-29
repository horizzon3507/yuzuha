export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/info') {
      return Response.json({
        name: 'yuzuha',
        version: '0.8.0',
        node: '>=22.13.0',
        fluxer: '3.3.0',
        functions: 459,
        license: 'MIT',
        runtime: 'cloudflare-pages-worker',
      });
    }

    return env.ASSETS.fetch(request);
  },
};
