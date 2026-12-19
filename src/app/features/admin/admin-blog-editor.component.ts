import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BlogCategoryRow, BlogTagRow } from '../../core/models/supabase-database.model';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { BlogAdminService } from '../../core/services/blog-admin.service';

@Component({
  selector: 'app-admin-blog-editor',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-blog-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBlogEditorComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AdminAuthService);
  private readonly blogAdmin = inject(BlogAdminService);

  @ViewChild('contentEditor') private contentEditor?: ElementRef<HTMLTextAreaElement>;

  readonly categories = signal<BlogCategoryRow[]>([]);
  readonly tags = signal<BlogTagRow[]>([]);
  readonly isEditing = signal(this.route.snapshot.paramMap.has('slug'));
  readonly postId = signal<string | null>(null);
  readonly previewOpen = signal(false);
  readonly toast = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly editorError = signal('');
  readonly title = signal('');
  readonly slug = signal('');
  readonly slugManuallyEdited = signal(false);
  readonly excerpt = signal('');
  readonly category = signal<string | null>(null);
  readonly content = signal('');
  readonly selectedTags = signal<string[]>([]);
  readonly coverImagePath = signal('');
  readonly coverImagePreviewUrl = signal<string | null>(null);
  readonly coverUploading = signal(false);
  readonly coverDropActive = signal(false);
  readonly coverImageError = signal('');
  readonly seoTitle = signal('');
  readonly seoDescription = signal('');
  readonly publishState = signal<'Draft' | 'Published'>('Draft');
  readonly authorName = () => this.auth.adminUser()?.display_name ?? 'Admin';
  readonly selectedCategoryName = computed(
    () => this.categories().find((item) => item.id === this.category())?.name ?? 'Wholecraft',
  );
  readonly readingMinutes = computed(() => Math.max(1, Math.ceil(this.wordCount() / 200)));
  readonly wordCount = computed(
    () => this.content().trim().split(/\s+/).filter((word) => word.length > 0).length,
  );

  constructor() {
    const requestedSlug = this.route.snapshot.paramMap.get('slug');
    void this.loadEditorData(requestedSlug);
  }

  async loadEditorData(slug: string | null): Promise<void> {
    this.loading.set(true);
    this.editorError.set('');
    try {
      const [categories, tags] = await Promise.all([
        this.blogAdmin.listCategories(),
        this.blogAdmin.listTags(),
      ]);
      this.categories.set(categories);
      this.tags.set(tags);

      if (slug) {
        const record = await this.blogAdmin.getPost(slug);
        if (!record) throw new Error(`No blog post exists with the slug "${slug}".`);
        this.postId.set(record.post.id);
        this.title.set(record.post.title);
        this.slug.set(record.post.slug);
        this.excerpt.set(record.post.excerpt ?? '');
        this.category.set(record.post.category_id);
        this.content.set(record.content);
        this.selectedTags.set(record.tagIds);
        this.coverImagePath.set(record.post.cover_image_path ?? '');
        this.coverImagePreviewUrl.set(this.blogAdmin.coverImageUrl(record.post.cover_image_path));
        this.publishState.set(
          record.post.status.toLowerCase() === 'published' ? 'Published' : 'Draft',
        );
      }
    } catch (error) {
      this.editorError.set(error instanceof Error ? error.message : 'Could not load the blog editor data.');
    } finally {
      this.loading.set(false);
    }
  }

  retryLoad(): void {
    void this.loadEditorData(this.route.snapshot.paramMap.get('slug'));
  }

  updateTitle(value: string): void {
    this.title.set(value);
    this.seoTitle.set(value);
    if (!this.slugManuallyEdited()) this.slug.set(this.slugify(value));
  }

  updateSlug(value: string): void {
    this.slugManuallyEdited.set(true);
    this.slug.set(this.slugify(value));
  }

  toggleTag(tag: string): void {
    this.selectedTags.update((selected) =>
      selected.includes(tag) ? selected.filter((item) => item !== tag) : [...selected, tag],
    );
  }

  insertMarkdown(before: string, after = ''): void {
    const input = this.contentEditor?.nativeElement;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selection = this.content().slice(start, end) || 'text';
    const next = `${this.content().slice(0, start)}${before}${selection}${after}${this.content().slice(end)}`;
    this.content.set(next);
    requestAnimationFrame(() => {
      input.focus();
      const cursor = start + before.length + selection.length + after.length;
      input.setSelectionRange(cursor, cursor);
    });
  }

  async saveAs(state: 'Draft' | 'Published'): Promise<void> {
    if (this.loading() || this.saving() || this.coverUploading() || this.editorError()) return;
    if (!this.title().trim() || !this.slug().trim()) {
      this.toast.set('A post title and URL slug are required.');
      return;
    }

    this.saving.set(true);
    this.toast.set('');
    try {
      await this.blogAdmin.savePost(
        {
          title: this.title().trim(),
          slug: this.slug().trim(),
          excerpt: this.excerpt().trim(),
          categoryId: this.category(),
          coverImagePath: this.coverImagePath().trim() || null,
          content: this.content(),
          tagIds: this.selectedTags(),
          status: state === 'Published' ? 'published' : 'draft',
        },
        this.postId() ?? undefined,
      );
      await this.router.navigateByUrl('/admin/blogs');
    } catch (error) {
      this.toast.set(error instanceof Error ? error.message : 'Could not save this post.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    void this.router.navigateByUrl('/admin/blogs');
  }

  onCoverFileSelection(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) void this.uploadCoverImage(file);
  }

  onCoverDragOver(event: DragEvent): void {
    event.preventDefault();
    this.coverDropActive.set(true);
  }

  onCoverDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.coverDropActive.set(false);
  }

  onCoverDrop(event: DragEvent): void {
    event.preventDefault();
    this.coverDropActive.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) void this.uploadCoverImage(file);
  }

  updateCoverImagePath(value: string): void {
    this.coverImagePath.set(value);
    this.coverImagePreviewUrl.set(this.blogAdmin.coverImageUrl(value));
    this.coverImageError.set('');
  }

  clearCoverImage(): void {
    this.coverImagePath.set('');
    this.coverImagePreviewUrl.set(null);
    this.coverImageError.set('');
  }

  private async uploadCoverImage(file: File): Promise<void> {
    if (this.coverUploading()) return;
    this.coverUploading.set(true);
    this.coverImageError.set('');
    try {
      const uploaded = await this.blogAdmin.uploadCoverImage(file);
      this.coverImagePath.set(uploaded.path);
      this.coverImagePreviewUrl.set(uploaded.publicUrl);
    } catch (error) {
      this.coverImageError.set(error instanceof Error ? error.message : 'Could not upload this cover image.');
    } finally {
      this.coverUploading.set(false);
    }
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
