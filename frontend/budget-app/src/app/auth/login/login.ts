import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Header } from '../../shared/header/header';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, Header],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  async onLogin(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const response = await firstValueFrom(this.authService.login({ email: this.email, password: this.password }));
      this.authService.saveToken(response.token);
      this.router.navigate(['/dashboard']);
    } catch {
      this.error.set('Email sau parolă incorecte.');
    } finally {
      this.loading.set(false);
    }
  }
}
