import { TranslatePipe } from '../../core/translate.pipe';
import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService, Event } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { createApiState } from '../../core/api-state';
import { SeoService } from '../../core/seo.service';
import { map, Subscription, tap } from 'rxjs';
import { ToastService } from '../../services/toast.service';
import { ModalComponent } from '../../components/modal/modal';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [RouterLink, CommonModule, ModalComponent, TranslatePipe],
  templateUrl: './event-details.html',
  styleUrl: './event-details.scss'
})
export class EventDetails implements OnInit, OnDestroy {
  slug: string | null = '';
  eventState = createApiState<Event>();

  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  toastService = inject(ToastService);
  private seo = inject(SeoService);

  isRegistering = signal(false);
  isSuccessModalOpen = signal(false);
  registeredEventTitle = signal('');
  isPastEvent = signal(false);
  private routeSub?: Subscription;

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe(params => {
      this.slug = params.get('slug');
      this.fetchEvent();
    });
  }

  ngOnDestroy() {
    this.routeSub?.unsubscribe();
    this.eventState.cancel();
  }

  fetchEvent() {
    if (this.slug) {
      this.eventState.execute(
        this.dataService.getEventBySlug(this.slug).pipe(
          map(event => {
            if (event.date) {
              const eventDate = new Date(event.date);
              eventDate.setHours(0, 0, 0, 0);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              this.isPastEvent.set(eventDate < today);
            }
            return event;
          }),
          tap(event => {
            this.seo.setPage({
              title: event.title || 'Event',
              description: event.description || undefined,
              image: event.banner || null,
              url: typeof window !== 'undefined' ? window.location.href : undefined,
            });
          }),
        )
      );
    }
  }

  openRegisterModal(event: Event) {
    if (this.isRegistering()) return;

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: `/events/${this.slug}` } });
      return;
    }

    if (!event.id || event.registrationDisabledReason === 'MEMBERSHIP_REQUIRED') {
      return;
    }

    this.isRegistering.set(true);

    this.dataService.registerForEvent(event.id)
      .subscribe({
        next: () => {
          this.isRegistering.set(false);
          this.registeredEventTitle.set(event.title);
          this.isSuccessModalOpen.set(true);
          this.fetchEvent();
        },
        error: (err) => {
          this.isRegistering.set(false);
          if (err.error?.code === 'MEMBERSHIP_REQUIRED') {
            const current = this.eventState.data();
            if (current) {
              this.eventState.data.set({
                ...current,
                registrationDisabledReason: 'MEMBERSHIP_REQUIRED',
                canRegister: false,
              });
            }
          }
        }
      });
  }
}
