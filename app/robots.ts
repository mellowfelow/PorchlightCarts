import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  const privatePaths = [
    '/admin/',
    '/order/',
    '/api/admin/',
    '/checkout/',
    '/search/',
    '/thank-you-order/',
    '/thank-you-contact/',
    '/thank-you-wholesale/',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: privatePaths,
      },
      ...[
        'GPTBot',
        'OAI-SearchBot',
        'ChatGPT-User',
        'ClaudeBot',
        'Claude-SearchBot',
        'PerplexityBot',
        'Perplexity-User',
        'MistralAI-User',
        'MistralAI-Index',
        'Google-Extended',
        'Applebot',
        'Amazonbot',
        'Bytespider',
        'CCBot',
        'Meta-ExternalAgent',
        'Meta-WebIndexer',
        'cohere-ai',
      ].map((bot) => ({
        userAgent: bot,
        allow: '/' as const,
        disallow: privatePaths,
      })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
