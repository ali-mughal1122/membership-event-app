import { TranslatePipe } from '../../../core/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class AdminLogin {

  email = '';
  password = '';
  showPassword = signal(false);
  isLoading = signal(false);
  authService = inject(AuthService);
  router = inject(Router);

  login() {
    if (this.isLoading()) return;
    this.isLoading.set(true);
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        this.isLoading.set(false);
        if (res.access_token) {
          this.authService.setToken(res.access_token);
          if (this.authService.getUserType() !== 'ADMIN') {
            this.authService.logout();
            return;
          }
          this.router.navigate(['/admin/dashboard']);
        }
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }
}
