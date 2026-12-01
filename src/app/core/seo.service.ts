import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);

  setPage(opts: {
    title: string;
    description?: string;
    image?: string | null;
    url?: string;
  }) {
    const fullTitle = opts.title.includes('taxiterminalen')
      ? opts.title
      : `${opts.title} — taxiterminalen`;
    this.title.setTitle(fullTitle);

    if (opts.description) {
      this.meta.updateTag({ name: 'description', content: opts.description });
      this.meta.updateTag({ property: 'og:description', content: opts.description });
    }

    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:type', content: 'website' });

    if (opts.url) {
      this.meta.updateTag({ property: 'og:url', content: opts.url });
    }
    if (opts.image) {
      this.meta.updateTag({ property: 'og:image', content: opts.image });
    }
  }
}
