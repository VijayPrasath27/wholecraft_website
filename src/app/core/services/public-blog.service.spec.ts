import { TestBed } from '@angular/core/testing';
import { PublicBlogService } from './public-blog.service';

describe('PublicBlogService', () => {
  it('formats the editor Markdown and escapes HTML before rendering', () => {
    const service = TestBed.inject(PublicBlogService);

    const html = service.formatMarkdown(
      '## A title\n\nA **bold** note with [a link](https://example.com).\n\n<script>alert(1)</script>',
    );

    expect(html).toContain('<h3>A title</h3>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<a href="https://example.com"');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>');
  });
});
