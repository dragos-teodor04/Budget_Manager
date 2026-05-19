import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom } from 'rxjs';
import { Header } from '../../shared/header/header';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, Header],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  fullName = '';
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  async onRegister(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const response = await firstValueFrom(this.authService.register({ fullName: this.fullName, email: this.email, password: this.password }));
      this.authService.saveToken(response.token);
      this.router.navigate(['/dashboard']);
    } catch {
      this.error.set('Email sau parolă incorecte.');
    } finally {
      this.loading.set(false);
    }
  }

}
