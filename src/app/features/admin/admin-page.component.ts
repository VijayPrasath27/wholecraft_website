import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BlogCategoryRow, BlogTagRow } from '../../core/models/supabase-database.model';
import { AdminBlogListItem, BlogAdminService } from '../../core/services/blog-admin.service';
import {
  PREVIEW_MESSAGES,
  PREVIEW_POSTS,
  PREVIEW_PROJECTS,
} from './admin-preview.data';

type AdminPageKey =
  | 'dashboard'
  | 'projects'
  | 'blogs'
  | 'categories'
  | 'tags'
  | 'messages'
  | 'media'
  | 'settings';

const PAGE_INFO: Record<AdminPageKey, { title: string; description: string; action: string }> = {
  dashboard: {
    title: 'Good morning, admin.',
    description: 'Here’s what’s happening across your Wholecraft website.',
    action: '',
  },
  projects: {
    title: 'Projects',
    description: 'Showcase the work you’re proud to put into the world.',
    action: 'Add project',
  },
  blogs: {
    title: 'Blog posts',
    description: 'Ideas, perspectives, and stories from the Wholecraft studio.',
    action: 'New post',
  },
  categories: {
    title: 'Categories',
    description: 'Organize your articles into clear, discoverable topics.',
    action: 'Add category',
  },
  tags: {
    title: 'Tags',
    description: 'Add useful labels to connect related posts.',
    action: 'Add tag',
  },
  messages: {
    title: 'Contact messages',
    description: 'A thoughtful reply is the start of great work.',
    action: '',
  },
  media: {
    title: 'Media library',
    description: 'Images and creative assets used across your website.',
    action: 'Upload media',
  },
  settings: {
    title: 'Website settings',
    description: 'Manage the details that shape your online presence.',
    action: '',
  },
};

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });

  readonly pageKey = computed<AdminPageKey>(() => {
    const page = this.routeData()['page'];
    return typeof page === 'string' && page in PAGE_INFO ? (page as AdminPageKey) : 'dashboard';
  });
  readonly pageInfo = computed(() => PAGE_INFO[this.pageKey()]);
  readonly projects = PREVIEW_PROJECTS;
  readonly previewPosts = PREVIEW_POSTS;
  readonly posts = signal<AdminBlogListItem[]>([]);
  readonly categories = signal<BlogCategoryRow[]>([]);
  readonly tags = signal<BlogTagRow[]>([]);
  readonly messages = PREVIEW_MESSAGES;
  readonly searchQuery = signal('');
  readonly statusFilter = signal('All statuses');
  readonly categoryFilter = signal('All categories');
  readonly messageFilter = signal('All messages');
  readonly selectedMessage = signal<number | null>(0);
  readonly editorOpen = signal(false);
  readonly editorItemId = signal<string | null>(null);
  readonly editorName = signal('');
  readonly editorSlug = signal('');
  readonly toast = signal('');
  readonly dataLoading = signal(false);
  readonly dataError = signal('');

  constructor(private readonly blogAdmin: BlogAdminService) {
    void this.loadCurrentSection();
  }

  readonly dashboardStats = computed(() => {
    const loading = this.dataLoading();
    const error = this.dataError();
    const posts = this.posts();
    const published = posts.filter((post) => post.status === 'Published').length;
    const valueForPosts = loading ? '…' : error ? '—' : String(posts.length);
    const valueForPublished = loading ? '…' : error ? '—' : String(published);
    const noteForPosts = error ? 'Could not load live data' : loading ? 'Loading from Supabase' : 'Live from Supabase';
    return [
      { label: 'Total projects', value: '12', change: 'Preview sample', icon: 'deployed_code', tone: 'gold', live: false },
      { label: 'Published projects', value: '08', change: 'Preview sample', icon: 'language', tone: 'green', live: false },
      { label: 'Blog posts', value: valueForPosts, change: noteForPosts, icon: 'article', tone: 'blue', live: true },
      { label: 'Published posts', value: valueForPublished, change: noteForPosts, icon: 'task_alt', tone: 'violet', live: true },
      { label: 'New messages', value: '03', change: 'Preview sample', icon: 'mark_email_unread', tone: 'orange', live: false },
      { label: 'Media files', value: '46', change: 'Preview sample', icon: 'perm_media', tone: 'pink', live: false },
    ];
  });

  readonly filteredProjects = computed(() => {
    const search = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.projects.filter((project) => {
      const matchesSearch = !search || `${project.title} ${project.category}`.toLowerCase().includes(search);
      return matchesSearch && (status === 'All statuses' || project.status === status);
    });
  });

  readonly filteredPosts = computed(() => {
    const search = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.posts().filter((post) => {
      const matchesSearch = !search || `${post.title} ${post.category}`.toLowerCase().includes(search);
      const matchesCategory =
        this.categoryFilter() === 'All categories' || post.categoryId === this.categoryFilter();
      return matchesSearch && matchesCategory && (status === 'All statuses' || post.status === status);
    });
  });

  readonly filteredMessages = computed(() => {
    const search = this.searchQuery().trim().toLowerCase();
    return this.messages
      .map((message, index) => ({ ...message, index }))
      .filter((message) => {
        const matchesSearch = !search || `${message.name} ${message.email} ${message.subject}`.toLowerCase().includes(search);
        const matchesFilter =
          this.messageFilter() === 'All messages' ||
          (this.messageFilter() === 'Unread' && message.unread) ||
          (this.messageFilter() === 'Read' && !message.unread);
        return matchesSearch && matchesFilter;
      });
  });

  readonly filteredMedia = computed(() => {
    const search = this.searchQuery().trim().toLowerCase();
    return this.projects.filter((project) => !search || project.title.toLowerCase().includes(search));
  });

  onSearch(event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement) this.searchQuery.set(input.value);
  }

  onStatusChange(event: Event): void {
    const select = event.target;
    if (select instanceof HTMLSelectElement) this.statusFilter.set(select.value);
  }

  onCategoryChange(event: Event): void {
    const select = event.target;
    if (select instanceof HTMLSelectElement) this.categoryFilter.set(select.value);
  }

  openEditor(): void {
    if (this.pageKey() === 'blogs') {
      void this.router.navigateByUrl('/admin/blogs/new');
      return;
    }
    if (this.pageKey() === 'media') {
      this.announce('Media upload will be available after Supabase Storage is connected.');
      return;
    }
    this.editorItemId.set(null);
    this.editorName.set('');
    this.editorSlug.set('');
    this.editorOpen.set(true);
  }

  async saveItem(event: Event): Promise<void> {
    event.preventDefault();
    const name = this.editorName().trim();
    const slug = this.editorSlug().trim();
    if (this.pageKey() === 'categories' || this.pageKey() === 'tags') {
      if (!name || !slug) return;
      try {
        const id = this.editorItemId();
        if (this.pageKey() === 'categories') {
          if (id) await this.blogAdmin.updateCategory(id, name, slug);
          else await this.blogAdmin.createCategory(name, slug);
        } else {
          if (id) await this.blogAdmin.updateTag(id, name, slug);
          else await this.blogAdmin.createTag(name, slug);
        }
        this.editorOpen.set(false);
        await this.loadCurrentSection();
        this.announce(`${this.pageKey() === 'categories' ? 'Category' : 'Tag'} saved.`);
      } catch (error) {
        this.announce(error instanceof Error ? error.message : 'Could not save this item.');
      }
      return;
    }

    this.editorOpen.set(false);
    this.announce('Preview only — connect Supabase to save changes.');
  }

  announcePreviewAction(action: string): void {
    this.announce(`${action} is a preview action. Connect Supabase to save changes.`);
  }

  editBlog(slug: string): void {
    void this.router.navigate(['/admin/blogs', slug, 'edit']);
  }

  editTaxonomy(id: string, name: string, slug: string): void {
    this.editorItemId.set(id);
    this.editorName.set(name);
    this.editorSlug.set(slug);
    this.editorOpen.set(true);
  }

  async deleteTaxonomy(kind: 'category' | 'tag', id: string, name: string): Promise<void> {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      if (kind === 'category') await this.blogAdmin.deleteCategory(id);
      else await this.blogAdmin.deleteTag(id);
      await this.loadCurrentSection();
      this.announce(`${kind === 'category' ? 'Category' : 'Tag'} deleted.`);
    } catch (error) {
      this.announce(error instanceof Error ? error.message : `Could not delete this ${kind}.`);
    }
  }

  async setPostStatus(post: AdminBlogListItem): Promise<void> {
    const nextStatus = post.status === 'Published' ? 'draft' : 'published';
    try {
      await this.blogAdmin.setPostStatus(post.id, nextStatus);
      await this.loadCurrentSection();
      this.announce(`Post ${nextStatus === 'published' ? 'published' : 'moved to drafts'}.`);
    } catch (error) {
      this.announce(error instanceof Error ? error.message : 'Could not update post status.');
    }
  }

  async deletePost(post: AdminBlogListItem): Promise<void> {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await this.blogAdmin.deletePost(post.id);
      await this.loadCurrentSection();
      this.announce('Post deleted.');
    } catch (error) {
      this.announce(error instanceof Error ? error.message : 'Could not delete this post.');
    }
  }

  closeEditor(): void {
    this.editorOpen.set(false);
  }

  refreshData(): void {
    void this.loadCurrentSection();
  }

  private announce(message: string): void {
    this.toast.set(message);
    window.setTimeout(() => this.toast.set(''), 3500);
  }

  private async loadCurrentSection(): Promise<void> {
    const page = this.pageKey();
    if (!['dashboard', 'blogs', 'categories', 'tags'].includes(page)) return;

    this.dataLoading.set(true);
    this.dataError.set('');
    try {
      if (page === 'dashboard') {
        this.posts.set(await this.blogAdmin.listPosts());
      } else if (page === 'blogs') {
        const [posts, categories] = await Promise.all([
          this.blogAdmin.listPosts(),
          this.blogAdmin.listCategories(),
        ]);
        this.posts.set(posts);
        this.categories.set(categories);
      } else if (page === 'categories') {
        this.categories.set(await this.blogAdmin.listCategories());
      } else {
        this.tags.set(await this.blogAdmin.listTags());
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load blog data.';
      this.dataError.set(message);
    } finally {
      this.dataLoading.set(false);
    }
  }
}
