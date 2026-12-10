import { TranslatePipe } from '../../core/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { HttpHeaders } from '@angular/common/http';
import { ToastService } from '../../services/toast.service';
import { HttpRequest } from '../../core/http-request.service';
import { AppEndpointsMapping } from '../../core/endpoints';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.scss'
})
export class ContactUs {
  private http = inject(HttpRequest);
  private toastService = inject(ToastService);
  private title = inject(Title);

  form = {
    name: '',
    email: '',
    message: '',
  };

  isSubmitting = signal(false);
  submitted = signal(false);

  constructor() {
    this.title.setTitle('Contact — taxiterminalen');
  }

  submit() {
    if (this.isSubmitting()) return;
    const name = this.form.name.trim();
    const email = this.form.email.trim();
    const message = this.form.message.trim();
    if (name.length < 2 || !email || message.length < 10) {
      this.toastService.error('Please fill in your name, email, and a message (min 10 characters).');
      return;
    }

    this.isSubmitting.set(true);
    this.http
      .post(
        AppEndpointsMapping.SubmitContact,
        { name, email, message },
        { headers: new HttpHeaders({ 'X-Skip-Error-Toast': '1' }) },
      )
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.submitted.set(true);
          this.form = { name: '', email: '', message: '' };
          this.toastService.success('Your message has been sent.');
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.toastService.error(
            err.error?.message || 'Unable to send your message right now. Please try again later.',
          );
        },
      });
  }
}
