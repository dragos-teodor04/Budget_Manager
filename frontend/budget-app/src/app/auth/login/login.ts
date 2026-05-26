import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Header } from '../../shared/header/header';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Header],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  loading = signal(false);
  error = signal('');

  async onLogin(): Promise<void> {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const email = (this.form.value.email ?? '').trim();
    const password = this.form.value.password ?? '';

    try {
      const response = await firstValueFrom(
        this.authService.login({ email, password })
      );
      this.authService.saveToken(response.token);
      this.router.navigate(['/dashboard']);
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 0) {
        this.error.set('Nu te poți conecta la server. Verifică conexiunea.');
      } else {
        this.error.set('Email sau parolă incorecte.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
