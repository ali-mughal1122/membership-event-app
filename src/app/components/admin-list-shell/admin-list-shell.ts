import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../pagination/pagination';
import { TranslatePipe } from '../../core/translate.pipe';

/**
 * Shared admin list chrome: title, search, loading/empty/error, pagination slot.
 */
@Component({
  selector: 'app-admin-list-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, TranslatePipe],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ title }}</h1>
          @if (subtitle) {
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ subtitle }}</p>
          }
        </div>
        <ng-content select="[actions]"></ng-content>
      </div>

      @if (showSearch) {
        <div class="relative max-w-md">
          <input
            type="search"
            class="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-zinc-800 px-4 py-2.5 text-sm"
            [placeholder]="searchPlaceholder"
            [ngModel]="search"
            (ngModelChange)="searchChange.emit($event)"
          />
        </div>
      }

      @if (loading) {
        <div class="py-16 text-center text-gray-500">{{ 'common.loading' | translate }}</div>
      } @else if (error) {
        <div class="py-10 text-center text-red-600 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-900/40">
          <p class="font-medium">{{ error }}</p>
          <button type="button" class="mt-3 text-sm font-semibold underline" (click)="retry.emit()">Retry</button>
        </div>
      } @else if (empty) {
        <div class="py-16 text-center text-gray-500">{{ emptyMessage || ('common.no_results' | translate) }}</div>
      } @else {
        <ng-content></ng-content>
      }

      @if (!loading && !error && totalPages > 1) {
        <app-pagination
          [page]="page"
          [limit]="limit"
          [total]="total"
          [totalPages]="totalPages"
          (pageChange)="pageChange.emit($event)"
          (limitChange)="limitChange.emit($event)">
        </app-pagination>
      }
    </div>
  `,
})
export class AdminListShellComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() loading = false;
  @Input() error: string | null = null;
  @Input() empty = false;
  @Input() emptyMessage = '';
  @Input() showSearch = true;
  @Input() search = '';
  @Input() searchPlaceholder = 'Search…';
  @Input() page = 1;
  @Input() limit = 10;
  @Input() total = 0;
  @Input() totalPages = 1;

  @Output() searchChange = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() limitChange = new EventEmitter<number>();
  @Output() retry = new EventEmitter<void>();
}
