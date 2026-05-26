import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Header } from '../../shared/header/header';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Header],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  form = new FormGroup({
    fullName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  loading = signal(false);
  error = signal('');

  async onRegister(): Promise<void> {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const fullName = (this.form.value.fullName ?? '').trim();
    const email = (this.form.value.email ?? '').trim();
    const password = this.form.value.password ?? '';

    try {
      const response = await firstValueFrom(
        this.authService.register({ fullName, email, password })
      );
      this.authService.saveToken(response.token);
      this.router.navigate(['/dashboard']);
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 0) {
        this.error.set('Nu te poți conecta la server. Verifică conexiunea.');
      } else if (err instanceof HttpErrorResponse && typeof err.error === 'string' && err.error.toLowerCase().includes('already')) {
        this.error.set('Acest email este deja folosit.');
      } else {
        this.error.set('A apărut o eroare la înregistrare. Încearcă din nou.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
