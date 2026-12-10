import { Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { DataService, PublicWhatsAppSettings } from '../../services/data.service';
import { TranslatePipe } from '../../core/translate.pipe';

@Component({
  selector: 'app-whatsapp-floating-button',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './whatsapp-floating-button.component.html',
  styleUrl: './whatsapp-floating-button.component.scss'
})
export class WhatsappFloatingButtonComponent {
  private dataService = inject(DataService);

  readonly hasScrollToTop = input(false);

  readonly config = toSignal(
    this.dataService.getPublicWhatsAppSettings().pipe(
      catchError(() => of(null as PublicWhatsAppSettings | null)),
    ),
    { initialValue: null as PublicWhatsAppSettings | null },
  );
}
