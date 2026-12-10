import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpRequest } from '../core/http-request.service';
import { AppEndpointsMapping } from '../core/endpoints';
import { PaginatedResult, toQueryString } from '../core/pagination';
import {
  CreateNewsPayload,
  NewsItem,
  UpdateNewsPayload,
} from './data.service';

/** Domain API for news — extracted from the former DataService catch-all. */
@Injectable({ providedIn: 'root' })
export class NewsApiService {
  private http = inject(HttpRequest);

  getPublishedNews(params?: {
    page?: number | string;
    limit?: number | string;
    category?: string;
    search?: string;
  }): Observable<PaginatedResult<NewsItem>> {
    return this.http.get<PaginatedResult<NewsItem>>(
      `${AppEndpointsMapping.GetPublishedNews}${toQueryString(params || {})}`,
    );
  }

  getNewsBySlug(slug: string): Observable<NewsItem> {
    return this.http.get<NewsItem>(`${AppEndpointsMapping.GetNewsBySlug}/${slug}`);
  }

  getAdminNews(params?: {
    page?: number | string;
    limit?: number | string;
    category?: string;
    search?: string;
    isPublished?: string | boolean;
  }): Observable<PaginatedResult<NewsItem>> {
    return this.http.get<PaginatedResult<NewsItem>>(
      `${AppEndpointsMapping.GetAdminNews}${toQueryString(params || {})}`,
    );
  }

  createNews(payload: CreateNewsPayload): Observable<NewsItem> {
    return this.http.post<NewsItem>(AppEndpointsMapping.CreateNews, payload);
  }

  updateNews(id: string, payload: UpdateNewsPayload): Observable<NewsItem> {
    return this.http.patch<NewsItem>(`${AppEndpointsMapping.UpdateNews}/${id}`, payload);
  }

  deleteNews(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${AppEndpointsMapping.DeleteNews}/${id}`,
    );
  }
}
