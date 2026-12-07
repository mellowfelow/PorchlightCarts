import type { MetadataRoute } from 'next';
import { getAllProducts, getBrands, TAXONOMY } from '@/lib/catalog';
import { BLOG_POSTS } from '@/lib/blog';
import { getBaseUrl } from '@/lib/site';

interface NavNode {
  url?: string;
  children?: NavNode[];
}

function flattenUrls(nodes: NavNode[]): string[] {
  const out: string[] = [];
  for (const node of nodes) {
    if (node.url) out.push(node.url);
    if (node.children) out.push(...flattenUrls(node.children));
  }
  return out;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const now = new Date();

  const navRoutes: MetadataRoute.Sitemap = flattenUrls(TAXONOMY.navigation as NavNode[]).map((url) => ({
    url: `${baseUrl}${url}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: url === '/' ? 1.0 : 0.8,
  }));

  const brandRoutes: MetadataRoute.Sitemap = getBrands().map((b) => ({
    url: `${baseUrl}${b.url}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = getAllProducts().map((p) => ({
    url: `${baseUrl}${p.url}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
    images: p.images.length ? p.images.map((img) => `${baseUrl}${img}`) : undefined,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}/`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...navRoutes, ...brandRoutes, ...productRoutes, ...blogRoutes];
}
