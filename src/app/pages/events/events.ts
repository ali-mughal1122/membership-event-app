import { TranslatePipe } from '../../core/translate.pipe';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Event } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../../components/modal/modal';
import { PaginationComponent } from '../../components/pagination/pagination';
import { createApiState } from '../../core/api-state';
import { map } from 'rxjs';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule, ModalComponent, PaginationComponent, TranslatePipe],
  templateUrl: './events.html',
  styleUrl: './events.scss'
})
export class Events implements OnInit, OnDestroy {
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);
  toastService = inject(ToastService);

  eventsState = createApiState<Event[]>([]);
  upcomingEvents = signal<Event[]>([]);
  pastEvents = signal<Event[]>([]);
  searchQuery = '';
  page = signal(1);
  limit = signal(12);
  total = signal(0);
  totalPages = signal(1);
  isSuccessModalOpen = signal(false);
  registeredEventTitle = '';
  isRegistering = signal(false);
  registeringEventId = signal<number | string | null>(null);
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit() {
    this.fetchEvents();
  }

  ngOnDestroy() {
    this.eventsState.cancel();
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  fetchEvents() {
    this.eventsState.execute(
      this.dataService
        .getPublishedEventsPage({
          page: this.page(),
          limit: this.limit(),
          search: this.searchQuery.trim() || undefined,
        })
        .pipe(
          map((res) => {
            this.total.set(res.total);
            this.totalPages.set(res.totalPages);
            this.page.set(res.page);

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const upcoming = res.data
              .filter((e) => {
                if (!e.date) return true;
                const eventDate = new Date(e.date);
                eventDate.setHours(0, 0, 0, 0);
                return eventDate >= today;
              })
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

            const past = res.data
              .filter((e) => {
                if (!e.date) return false;
                const eventDate = new Date(e.date);
                eventDate.setHours(0, 0, 0, 0);
                return eventDate < today;
              })
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            this.upcomingEvents.set(upcoming);
            this.pastEvents.set(past);
            return res.data;
          }),
        ),
    );
  }

  onSearchChange() {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page.set(1);
      this.fetchEvents();
    }, 350);
  }

  onPageChange(newPage: number) {
    this.page.set(newPage);
    this.fetchEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onLimitChange(newLimit: number) {
    this.limit.set(newLimit);
    this.page.set(1);
    this.fetchEvents();
  }

  openRegisterModal(event: Event) {
    if (this.isRegistering()) return;

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/events' } });
      return;
    }

    if (event.registrationDisabledReason === 'MEMBERSHIP_REQUIRED' || !event.id) {
      return;
    }

    this.isRegistering.set(true);
    this.registeringEventId.set(event.id);

    this.dataService.registerForEvent(event.id).subscribe({
      next: () => {
        this.isRegistering.set(false);
        this.registeringEventId.set(null);
        this.registeredEventTitle = event.title;
        this.isSuccessModalOpen.set(true);
        this.fetchEvents();
      },
      error: (err) => {
        this.isRegistering.set(false);
        this.registeringEventId.set(null);
        if (err.error?.code === 'MEMBERSHIP_REQUIRED') {
          this.upcomingEvents.update((list) =>
            list.map((e) =>
              e.id === event.id
                ? { ...e, registrationDisabledReason: 'MEMBERSHIP_REQUIRED', canRegister: false }
                : e,
            ),
          );
        }
      },
    });
  }
}
