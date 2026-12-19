import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicBlogPost, PublicBlogService } from '../../core/services/public-blog.service';
import { SiteFooterComponent } from '../sections/site-footer.component';
import { SiteHeaderComponent } from '../sections/site-header.component';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './blog-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogListComponent {
  private readonly blog = inject(PublicBlogService);

  readonly posts = signal<PublicBlogPost[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    void this.loadPosts();
  }

  async loadPosts(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.posts.set(await this.blog.listPublishedPosts());
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load blogs.');
    } finally {
      this.loading.set(false);
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}
