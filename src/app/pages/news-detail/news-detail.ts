import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TranslatePipe } from '../../core/translate.pipe';
import { sanitizeHtml } from '../../core/html-sanitize';
import { SeoService } from '../../core/seo.service';
import { DataService, NewsItem } from '../../services/data.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './news-detail.html',
  styleUrl: './news-detail.scss',
})
export class NewsDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private dataService = inject(DataService);
  private toastService = inject(ToastService);
  private seo = inject(SeoService);

  article = signal<NewsItem | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);
  safeContent = computed(() => sanitizeHtml(this.article()?.content));

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (slug) {
        this.fetchArticle(slug);
      }
    });
  }

  fetchArticle(slug: string) {
    this.isLoading.set(true);
    this.error.set(null);
    this.dataService.getNewsBySlug(slug).subscribe({
      next: (item) => {
        this.article.set(item);
        this.isLoading.set(false);
        this.seo.setPage({
          title: item.title || 'News',
          description: item.summary || undefined,
          image: item.coverImage || null,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
        });
      },
      error: (err) => {
        console.error('Failed to load article', err);
        this.error.set('Article not found');
        this.isLoading.set(false);
      },
    });
  }

  shareArticle() {
    if (navigator.share && this.article()) {
      navigator.share({
        title: this.article()?.title,
        text: this.article()?.summary,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      this.toastService.success('Link copied to clipboard!');
    }
  }
}

