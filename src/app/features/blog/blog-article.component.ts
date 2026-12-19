import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PublicBlogArticle, PublicBlogService } from '../../core/services/public-blog.service';
import { SiteFooterComponent } from '../sections/site-footer.component';
import { SiteHeaderComponent } from '../sections/site-header.component';

@Component({
  selector: 'app-blog-article',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './blog-article.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogArticleComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly blog = inject(PublicBlogService);

  readonly article = signal<PublicBlogArticle | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      void this.loadArticle(params.get('slug'));
    });
  }

  async loadArticle(slug = this.route.snapshot.paramMap.get('slug')): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      if (!slug) throw new Error('This blog address is incomplete.');
      this.article.set(await this.blog.getPublishedPost(slug));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load this blog.');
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

  readingMinutes(content: string): number {
    return Math.max(1, Math.ceil(content.trim().split(/\s+/).filter(Boolean).length / 200));
  }

  markdownHtml(content: string): string {
    return this.blog.formatMarkdown(content);
  }
}
