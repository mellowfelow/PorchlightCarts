import { getBaseUrl } from '@/lib/site';

const AI_BOTS = [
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
];

const PRIVATE_PATHS = [
  '/admin/',
  '/order/',
  '/api/admin/',
  '/checkout/',
  '/search/',
  '/thank-you-order/',
  '/thank-you-contact/',
  '/thank-you-wholesale/',
];

export function GET() {
  const baseUrl = getBaseUrl();
  const disallowBlock = PRIVATE_PATHS.map((p) => `Disallow: ${p}`).join('\n');

  const contentSignal = 'Content-Signal: ai-train=no, search=yes, ai-input=no';
  const wildcardBlock = `User-Agent: *\nAllow: /\n${disallowBlock}\n${contentSignal}`;
  const botBlocks = AI_BOTS.map(
    (bot) => `User-Agent: ${bot}\nAllow: /\n${disallowBlock}\n${contentSignal}`
  ).join('\n\n');

  const body = [
    wildcardBlock,
    '',
    botBlocks,
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `Host: ${baseUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
