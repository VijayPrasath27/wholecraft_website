import { Injectable } from '@angular/core';
import { BlogBlockRow, BlogCategoryRow, BlogPostRow } from '../models/supabase-database.model';
import { BLOG_COVER_BUCKET } from './blog-admin.service';
import { SupabaseClientService } from './supabase-client.service';

export interface PublicBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string;
  category: string;
}

export interface PublicBlogArticle extends PublicBlogPost {
  content: string;
}

@Injectable({ providedIn: 'root' })
export class PublicBlogService {
  constructor(private readonly supabase: SupabaseClientService) {}

  async listPublishedPosts(): Promise<PublicBlogPost[]> {
    const client = this.supabase.client;
    const [postsResult, categoriesResult] = await Promise.all([
      client
        .from('blog_posts')
        .select('id, author_id, category_id, title, slug, excerpt, cover_image_path, status, published_at, created_at, updated_at')
        .eq('status', 'published')
        .not('published_at', 'is', null)
        .order('published_at', { ascending: false }),
      client.from('blog_categories').select('id, name, slug, created_at').order('name'),
    ]);

    if (postsResult.error) throw new Error(`Could not load published blogs: ${postsResult.error.message}`);
    if (categoriesResult.error) {
      throw new Error(`Could not load blog categories: ${categoriesResult.error.message}`);
    }

    return this.mapPosts(postsResult.data, categoriesResult.data);
  }

  async getPublishedPost(slug: string): Promise<PublicBlogArticle | null> {
    const client = this.supabase.client;
    const { data: post, error: postError } = await client
      .from('blog_posts')
      .select('id, author_id, category_id, title, slug, excerpt, cover_image_path, status, published_at, created_at, updated_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .not('published_at', 'is', null)
      .maybeSingle();

    if (postError) throw new Error(`Could not load this blog: ${postError.message}`);
    if (!post) return null;

    const [blocksResult, categoriesResult] = await Promise.all([
      client
        .from('blog_blocks')
        .select('id, post_id, block_type, content, position, created_at')
        .eq('post_id', post.id)
        .order('position'),
      client.from('blog_categories').select('id, name, slug, created_at').order('name'),
    ]);
    if (blocksResult.error) throw new Error(`Could not load blog content: ${blocksResult.error.message}`);
    if (categoriesResult.error) {
      throw new Error(`Could not load blog categories: ${categoriesResult.error.message}`);
    }

    const unsupportedBlock = blocksResult.data.find((block) => block.block_type !== 'markdown');
    if (unsupportedBlock) {
      throw new Error('This blog contains a content format that the public reader does not support yet.');
    }

    const mapped = this.mapPosts([post], categoriesResult.data)[0];
    return { ...mapped, content: this.readMarkdown(blocksResult.data) };
  }

  formatMarkdown(markdown: string): string {
    const lines = markdown.split(/\r?\n/);
    const output: string[] = [];
    let paragraph: string[] = [];
    let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
    let quote: string[] = [];

    const flushParagraph = () => {
      if (paragraph.length) {
        output.push(`<p>${this.formatInline(paragraph.join(' '))}</p>`);
        paragraph = [];
      }
    };
    const flushList = () => {
      if (list) {
        output.push(`<${list.type}>${list.items.map((item) => `<li>${this.formatInline(item)}</li>`).join('')}</${list.type}>`);
        list = null;
      }
    };
    const flushQuote = () => {
      if (quote.length) {
        output.push(`<blockquote><p>${this.formatInline(quote.join(' '))}</p></blockquote>`);
        quote = [];
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        flushParagraph();
        flushList();
        flushQuote();
        continue;
      }

      const heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) {
        flushParagraph();
        flushList();
        flushQuote();
        const level = Math.min(heading[1].length + 1, 4);
        output.push(`<h${level}>${this.formatInline(heading[2])}</h${level}>`);
        continue;
      }

      if (line.startsWith('>')) {
        flushParagraph();
        flushList();
        quote.push(line.replace(/^>\s?/, ''));
        continue;
      }

      const listItem = /^([-*]|\d+\.)\s+(.+)$/.exec(line);
      if (listItem) {
        flushParagraph();
        flushQuote();
        const type = /^\d/.test(listItem[1]) ? 'ol' : 'ul';
        if (list && list.type !== type) flushList();
        list ??= { type, items: [] };
        list.items.push(listItem[2]);
        continue;
      }

      flushList();
      flushQuote();
      paragraph.push(line);
    }

    flushParagraph();
    flushList();
    flushQuote();
    return output.join('');
  }

  private mapPosts(posts: BlogPostRow[], categories: BlogCategoryRow[]): PublicBlogPost[] {
    const names = new Map(categories.map((category) => [category.id, category.name]));
    return posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt ?? '',
      coverImageUrl: this.publicImageUrl(post.cover_image_path),
      publishedAt: post.published_at ?? post.created_at,
      category: post.category_id ? names.get(post.category_id) ?? 'Wholecraft' : 'Wholecraft',
    }));
  }

  private readMarkdown(blocks: BlogBlockRow[]): string {
    return blocks
      .map((block) => {
        if (typeof block.content !== 'object' || block.content === null || Array.isArray(block.content)) {
          return '';
        }
        const text = block.content['text'];
        return typeof text === 'string' ? text : '';
      })
      .join('\n\n');
  }

  private formatInline(value: string): string {
    let html = value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };
      return entities[character];
    });

    html = html.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );
    return html
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  private publicImageUrl(value: string | null): string | null {
    if (!value) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url.toString() : null;
    } catch {
      const { data } = this.supabase.client.storage.from(BLOG_COVER_BUCKET).getPublicUrl(value);
      return data.publicUrl;
    }
  }
}
