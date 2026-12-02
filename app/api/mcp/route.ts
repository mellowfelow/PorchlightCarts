import { NextRequest, NextResponse } from 'next/server';
import { CATEGORIES, getProductBySlug, PRODUCTS, searchProducts } from '@/lib/products';
import { calculateShipping } from '@/lib/shipping';
import { ALL_PLATFORMS, evaluateAccessoriesForPlatform } from '@/lib/compatibility';
import { SITE } from '@/lib/site';

const MCP_TOOLS = [
  {
    name: 'search_products',
    description: 'Search Porchlight Carts golf carts and accessories by keyword, brand, or category.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search keyword (e.g. "lifted", "6 passenger", "lithium", "LSV")' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_product',
    description: 'Get full specifications, pricing, and availability for a golf cart or accessory by slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Product URL slug' },
      },
      required: ['slug'],
    },
  },
  {
    name: 'list_categories',
    description: 'List all Porchlight Carts categories and subcategories.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'estimate_shipping',
    description: 'Calculate US ZIP-code and weight-based freight shipping for a product ID and quantity across all 50 US states.',
    inputSchema: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: 'Product ID (e.g. plc-icon-i40l)' },
        quantity: { type: 'number', description: 'Quantity (default 1)' },
        zip: { type: 'string', description: '5-digit US ZIP code' },
      },
      required: ['productId', 'zip'],
    },
  },
  {
    name: 'check_compatibility',
    description: 'Check lithium battery conversion, 6-inch lift kit, and 4-passenger enclosure/soundbar compatibility for a golf cart model or existing platform.',
    inputSchema: {
      type: 'object',
      properties: {
        platformId: {
          type: 'string',
          description: 'Product ID or existing platform ID (e.g. plc-icon-i40l, plc-ezgo-liberty-lsv, own-clubcar-precedent-48v)',
        },
      },
      required: ['platformId'],
    },
  },
];

export async function GET() {
  return NextResponse.json({
    protocol: 'mcp-streamable-http',
    server: SITE.name,
    version: '1.0.0',
    tools: MCP_TOOLS,
  });
}

export async function POST(req: NextRequest) {
  try {
    const rpc = await req.json();
    const id = rpc?.id ?? null;
    const method = rpc?.method;

    if (method === 'initialize') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2025-03-26',
          serverInfo: { name: SITE.name, version: '1.0.0' },
          capabilities: { tools: {} },
        },
      });
    }

    if (method === 'tools/list') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: { tools: MCP_TOOLS },
      });
    }

    if (method === 'tools/call') {
      const toolName = rpc?.params?.name;
      const args = rpc?.params?.arguments || {};

      if (toolName === 'search_products') {
        const matches = searchProducts(String(args.query || ''));
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(matches, null, 2) }],
          },
        });
      }

      if (toolName === 'get_product') {
        const product = getProductBySlug(String(args.slug || ''));
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(product || { error: 'Product not found' }, null, 2),
              },
            ],
          },
        });
      }

      if (toolName === 'list_categories') {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(CATEGORIES, null, 2) }],
          },
        });
      }

      if (toolName === 'estimate_shipping') {
        const quote = calculateShipping(
          [
            {
              productId: String(args.productId || PRODUCTS[0].id),
              quantity: Math.max(1, Number(args.quantity || 1)),
            },
          ],
          String(args.zip || '')
        );
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(quote, null, 2) }],
          },
        });
      }

      if (toolName === 'check_compatibility') {
        const pid = String(args.platformId || '');
        const platform =
          ALL_PLATFORMS.find((p) => p.id === pid || p.productId === pid) || ALL_PLATFORMS[0];
        const results = evaluateAccessoriesForPlatform(platform);
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    platform,
                    accessories: results.map((r) => ({
                      accessoryId: r.accessory.id,
                      name: r.accessory.name,
                      price: r.accessory.price,
                      status: r.status,
                      verdictLabel: r.verdictLabel,
                      summary: r.summary,
                      technicalNotes: r.technicalNotes,
                    })),
                  },
                  null,
                  2
                ),
              },
            ],
          },
        });
      }

      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Unknown tool: ${String(toolName)}` },
      });
    }

    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unsupported method: ${String(method)}` },
    });
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
      { status: 400 }
    );
  }
}
