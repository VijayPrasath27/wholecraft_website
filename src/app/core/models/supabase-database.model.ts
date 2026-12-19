export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type TableDefinition<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type AdminUserRow = {
  user_id: string;
  display_name: string;
  created_at: string;
};

export type BlogCategoryRow = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type BlogTagRow = {
  id: string;
  name: string;
  slug: string;
};

export type BlogPostRow = {
  id: string;
  author_id: string;
  category_id: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_path: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BlogBlockRow = {
  id: string;
  post_id: string;
  block_type: string;
  content: Json;
  position: number;
  created_at: string;
};

export type BlogPostTagRow = {
  post_id: string;
  tag_id: string;
};

export interface Database {
  public: {
    Tables: {
      admin_users: TableDefinition<
        AdminUserRow,
        Pick<AdminUserRow, 'user_id' | 'display_name'> & Partial<Pick<AdminUserRow, 'created_at'>>,
        Partial<AdminUserRow>
      >;
      blog_categories: TableDefinition<
        BlogCategoryRow,
        Pick<BlogCategoryRow, 'name' | 'slug'> & Partial<Pick<BlogCategoryRow, 'id' | 'created_at'>>,
        Partial<BlogCategoryRow>
      >;
      blog_tags: TableDefinition<
        BlogTagRow,
        Pick<BlogTagRow, 'name' | 'slug'> & Partial<Pick<BlogTagRow, 'id'>>,
        Partial<BlogTagRow>
      >;
      blog_posts: TableDefinition<
        BlogPostRow,
        Pick<BlogPostRow, 'author_id' | 'title' | 'slug' | 'status'> &
          Partial<
            Pick<
              BlogPostRow,
              | 'id'
              | 'category_id'
              | 'excerpt'
              | 'cover_image_path'
              | 'published_at'
              | 'created_at'
              | 'updated_at'
            >
          >,
        Partial<BlogPostRow>
      >;
      blog_blocks: TableDefinition<
        BlogBlockRow,
        Pick<BlogBlockRow, 'post_id' | 'block_type' | 'content' | 'position'> &
          Partial<Pick<BlogBlockRow, 'id' | 'created_at'>>,
        Partial<BlogBlockRow>
      >;
      blog_post_tags: TableDefinition<BlogPostTagRow, BlogPostTagRow, Partial<BlogPostTagRow>>;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
