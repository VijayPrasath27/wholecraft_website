import { Injectable } from '@angular/core';
import {
  BlogBlockRow,
  BlogCategoryRow,
  BlogPostRow,
  BlogTagRow,
  Json,
} from '../models/supabase-database.model';
import { SupabaseClientService } from './supabase-client.service';

export const BLOG_COVER_BUCKET = 'blog-images';
const MAX_COVER_IMAGE_BYTES = 10 * 1024 * 1024;
const COVER_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export interface AdminBlogListItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string | null;
  category: string;
  status: 'Published' | 'Draft';
  updated: string;
  image: string | null;
}

export interface AdminBlogEditorRecord {
  post: BlogPostRow;
  content: string;
  tagIds: string[];
}

export interface BlogPostDraft {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryId: string | null;
  coverImagePath: string | null;
  content: string;
  tagIds: string[];
  status: 'draft' | 'published';
}

@Injectable({ providedIn: 'root' })
export class BlogAdminService {
  constructor(private readonly supabase: SupabaseClientService) {}

  async listPosts(): Promise<AdminBlogListItem[]> {
    const client = this.supabase.client;
    const [postsResult, categoriesResult] = await Promise.all([
      client
        .from('blog_posts')
        .select('id, author_id, category_id, title, slug, excerpt, cover_image_path, status, published_at, created_at, updated_at')
        .order('updated_at', { ascending: false }),
      client.from('blog_categories').select('id, name, slug, created_at').order('name'),
    ]);

    if (postsResult.error) throw new Error(`Could not load blog posts: ${postsResult.error.message}`);
    if (categoriesResult.error) {
      throw new Error(`Could not load blog categories: ${categoriesResult.error.message}`);
    }

    const categoryNames = new Map(
      categoriesResult.data.map((category) => [category.id, category.name]),
    );
    return postsResult.data.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      categoryId: post.category_id,
      category: post.category_id ? categoryNames.get(post.category_id) ?? 'Uncategorized' : 'Uncategorized',
      status: post.status.toLowerCase() === 'published' ? 'Published' : 'Draft',
      updated: this.formatDate(post.updated_at),
      image: this.coverImageUrl(post.cover_image_path),
    }));
  }

  async listCategories(): Promise<BlogCategoryRow[]> {
    const { data, error } = await this.supabase.client
      .from('blog_categories')
      .select('id, name, slug, created_at')
      .order('name');
    if (error) throw new Error(`Could not load blog categories: ${error.message}`);
    return data;
  }

  async listTags(): Promise<BlogTagRow[]> {
    const { data, error } = await this.supabase.client
      .from('blog_tags')
      .select('id, name, slug')
      .order('name');
    if (error) throw new Error(`Could not load blog tags: ${error.message}`);
    return data;
  }

  async getPost(slug: string): Promise<AdminBlogEditorRecord | null> {
    const client = this.supabase.client;
    const { data: post, error: postError } = await client
      .from('blog_posts')
      .select('id, author_id, category_id, title, slug, excerpt, cover_image_path, status, published_at, created_at, updated_at')
      .eq('slug', slug)
      .maybeSingle();
    if (postError) throw new Error(`Could not load this blog post: ${postError.message}`);
    if (!post) return null;

    const [blocksResult, tagsResult] = await Promise.all([
      client
        .from('blog_blocks')
        .select('id, post_id, block_type, content, position, created_at')
        .eq('post_id', post.id)
        .order('position'),
      client.from('blog_post_tags').select('tag_id').eq('post_id', post.id),
    ]);
    if (blocksResult.error) throw new Error(`Could not load post content: ${blocksResult.error.message}`);
    if (tagsResult.error) throw new Error(`Could not load post tags: ${tagsResult.error.message}`);

    const content = this.readMarkdownBlocks(blocksResult.data);
    return { post, content, tagIds: tagsResult.data.map((tag) => tag.tag_id) };
  }

  async uploadCoverImage(file: File): Promise<{ path: string; publicUrl: string }> {
    const extension = COVER_IMAGE_TYPES[file.type];
    if (!extension) throw new Error('Choose a JPG, PNG, or WebP image.');
    if (file.size > MAX_COVER_IMAGE_BYTES) throw new Error('Cover images must be 10 MB or smaller.');
    if (file.size === 0) throw new Error('The selected image is empty.');

    const { data: userData, error: userError } = await this.supabase.client.auth.getUser();
    if (userError) throw new Error(`Could not verify the uploader: ${userError.message}`);
    if (!userData.user) throw new Error('Your admin session has expired. Sign in again to upload an image.');

    const path = `${userData.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error } = await this.supabase.client.storage
      .from(BLOG_COVER_BUCKET)
      .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false });
    if (error) throw new Error(`Could not upload the cover image: ${error.message}`);

    return { path, publicUrl: this.coverImageUrl(path) ?? '' };
  }

  coverImageUrl(pathOrUrl: string | null): string | null {
    if (!pathOrUrl) return null;
    try {
      const url = new URL(pathOrUrl);
      return url.protocol === 'https:' ? url.toString() : null;
    } catch {
      const { data } = this.supabase.client.storage.from(BLOG_COVER_BUCKET).getPublicUrl(pathOrUrl);
      return data.publicUrl;
    }
  }

  async savePost(draft: BlogPostDraft, existingId?: string): Promise<string> {
    const client = this.supabase.client;
    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError) throw new Error(`Could not verify the author: ${userError.message}`);
    if (!userData.user) throw new Error('Your admin session has expired. Sign in again to continue.');

    const timestamp = new Date().toISOString();
    const publishedAt = draft.status === 'published' ? timestamp : null;
    let postId = existingId;

    if (existingId) {
      const { error } = await client
        .from('blog_posts')
        .update({
          title: draft.title,
          slug: draft.slug,
          excerpt: draft.excerpt || null,
          category_id: draft.categoryId,
          cover_image_path: draft.coverImagePath,
          status: draft.status,
          published_at: publishedAt,
          updated_at: timestamp,
        })
        .eq('id', existingId);
      if (error) throw new Error(`Could not update post details: ${error.message}`);
    } else {
      const { data, error } = await client
        .from('blog_posts')
        .insert({
          author_id: userData.user.id,
          title: draft.title,
          slug: draft.slug,
          excerpt: draft.excerpt || null,
          category_id: draft.categoryId,
          cover_image_path: draft.coverImagePath,
          status: draft.status,
          published_at: publishedAt,
        })
        .select('id')
        .single();
      if (error) throw new Error(`Could not create post: ${error.message}`);
      postId = data.id;
    }

    if (!postId) throw new Error('Supabase did not return a post ID.');
    await this.replacePostContent(postId, draft.content);
    await this.replacePostTags(postId, draft.tagIds);
    return postId;
  }

  async setPostStatus(id: string, status: 'draft' | 'published'): Promise<void> {
    const { error } = await this.supabase.client
      .from('blog_posts')
      .update({
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) throw new Error(`Could not update post status: ${error.message}`);
  }

  async deletePost(id: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_posts').delete().eq('id', id);
    if (error) throw new Error(`Could not delete post: ${error.message}`);
  }

  async createCategory(name: string, slug: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_categories').insert({ name, slug });
    if (error) throw new Error(`Could not create category: ${error.message}`);
  }

  async updateCategory(id: string, name: string, slug: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_categories').update({ name, slug }).eq('id', id);
    if (error) throw new Error(`Could not update category: ${error.message}`);
  }

  async deleteCategory(id: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_categories').delete().eq('id', id);
    if (error) throw new Error(`Could not delete category: ${error.message}`);
  }

  async createTag(name: string, slug: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_tags').insert({ name, slug });
    if (error) throw new Error(`Could not create tag: ${error.message}`);
  }

  async updateTag(id: string, name: string, slug: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_tags').update({ name, slug }).eq('id', id);
    if (error) throw new Error(`Could not update tag: ${error.message}`);
  }

  async deleteTag(id: string): Promise<void> {
    const { error } = await this.supabase.client.from('blog_tags').delete().eq('id', id);
    if (error) throw new Error(`Could not delete tag: ${error.message}`);
  }

  private async replacePostContent(postId: string, content: string): Promise<void> {
    const client = this.supabase.client;
    const { data: existingBlocks, error: loadError } = await client
      .from('blog_blocks')
      .select('id, post_id, block_type, content, position, created_at')
      .eq('post_id', postId);
    if (loadError) throw new Error(`Could not inspect existing post content: ${loadError.message}`);
    if (existingBlocks.some((block) => block.block_type !== 'markdown')) {
      throw new Error(
        'This post uses block types not supported by the Markdown editor. Its content was preserved; use a compatible editor before changing it.',
      );
    }

    const { error: deleteError } = await client.from('blog_blocks').delete().eq('post_id', postId);
    if (deleteError) throw new Error(`Could not replace post content: ${deleteError.message}`);
    if (!content.trim()) return;

    const markdownContent: Json = { format: 'markdown', text: content };
    const { error: insertError } = await client.from('blog_blocks').insert({
      post_id: postId,
      block_type: 'markdown',
      content: markdownContent,
      position: 0,
    });
    if (insertError) throw new Error(`Post details saved, but content was not saved: ${insertError.message}`);
  }

  private async replacePostTags(postId: string, tagIds: string[]): Promise<void> {
    const client = this.supabase.client;
    const { error: deleteError } = await client.from('blog_post_tags').delete().eq('post_id', postId);
    if (deleteError) throw new Error(`Post content saved, but existing tags could not be replaced: ${deleteError.message}`);
    if (!tagIds.length) return;

    const { error: insertError } = await client
      .from('blog_post_tags')
      .insert(tagIds.map((tagId) => ({ post_id: postId, tag_id: tagId })));
    if (insertError) throw new Error(`Post content saved, but tags were not saved: ${insertError.message}`);
  }

  private readMarkdownBlocks(blocks: BlogBlockRow[]): string {
    if (blocks.some((block) => block.block_type !== 'markdown')) {
      throw new Error(
        'This post uses block types not supported by the Markdown editor. It can be viewed on the blog list but not opened here.',
      );
    }
    return blocks
      .map((block) => {
        const content = block.content;
        if (typeof content !== 'object' || content === null || Array.isArray(content)) return '';
        const text = content['text'];
        return typeof text === 'string' ? text : '';
      })
      .join('\n\n');
  }

  private formatDate(value: string): string {
    return new Date(value).toLocaleDateString(undefined, {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
}
