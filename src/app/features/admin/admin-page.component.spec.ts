import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { BlogAdminService, AdminBlogListItem } from '../../core/services/blog-admin.service';
import { AdminPageComponent } from './admin-page.component';

const publishedPost: AdminBlogListItem = {
  id: 'post-1',
  title: 'Thoughtful product design',
  slug: 'thoughtful-product-design',
  categoryId: null,
  category: 'Design',
  status: 'Published',
  updated: 'Dec 19, 2026',
  image: null,
};

describe('AdminPageComponent dashboard', () => {
  it('shows live Supabase blog counts and recent posts after loading', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: BlogAdminService,
          useValue: { listPosts: vi.fn().mockResolvedValue([publishedPost]) },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdminPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[aria-label="Website statistics"]')?.textContent).toContain('LIVE');
    expect(element.textContent).toContain('Thoughtful product design');
    expect(element.textContent).toContain('live from Supabase');
    expect(element.textContent).toContain('Preview sample');
  });

  it('shows a dashboard error state and retry action when Supabase fails', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: BlogAdminService,
          useValue: { listPosts: vi.fn().mockRejectedValue(new Error('Supabase unavailable')) },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdminPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Supabase unavailable');
    expect(element.querySelector('.dashboard-inline-state button')?.textContent).toContain('Retry');
  });
});
