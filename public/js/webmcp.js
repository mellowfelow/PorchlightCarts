/* WebMCP browser capability registration for Porchlight Carts */
(function () {
  if (typeof window === 'undefined') return;
  const manifest = {
    name: 'Porchlight Carts',
    mcpEndpoint: 'https://porchlightcarts.com/api/mcp/',
    tools: ['search_products', 'get_product', 'list_categories', 'estimate_shipping', 'check_compatibility'],
  };
  window.__WEBMCP__ = manifest;
  if (navigator && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
    try {
      navigator.modelContext.registerTool({
        name: 'search_products',
        description: 'Search Porchlight Carts golf carts and accessories',
        execute: async function (args) {
          const q = encodeURIComponent((args && args.query) || '');
          const r = await fetch('/api/search/?q=' + q);
          return r.json();
        },
      });
    } catch (_) {
      // Ignore unsupported browser implementations
    }
  }
})();
