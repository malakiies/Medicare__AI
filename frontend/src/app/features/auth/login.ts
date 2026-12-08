import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <section class="hero">
      <div class="brand"><span>✚</span> MediCare AI</div>
      <h1>Administration de santé,<br>assistée par l'IA.</h1>
      <p>Patients, rendez-vous, indicateurs et assistant administratif dans un seul espace sécurisé.</p>
      <small>Projet portfolio — données fictives uniquement.</small>
    </section>
    <section class="panel">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h2>Welcome back</h2>
        <p class="muted">Connectez-vous pour accéder à votre espace.</p>
        <label class="field"><span>Email</span>
          <input type="email" formControlName="email" autocomplete="username" [class.invalid]="show('email')" />
          @if (show('email')) { <small>Email valide requis</small> }
        </label>
        <label class="field"><span>Password</span>
          <input type="password" formControlName="password" autocomplete="current-password" [class.invalid]="show('password')" />
          @if (show('password')) { <small>Mot de passe requis</small> }
        </label>
        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
        <button class="btn btn-primary submit" type="submit" [disabled]="loading()">{{ loading() ? 'Connexion…' : 'Sign in' }}</button>
      </form>
    </section>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 1.1fr 1fr; min-height: 100vh; }
    .hero { background: linear-gradient(160deg, var(--navy) 0%, #0d4a55 100%); color: #fff; padding: 64px; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
    .brand { font-size: 24px; font-weight: 800; } .brand span { color: #5fd0d0; }
    .hero h1 { font-size: 40px; line-height: 1.15; font-weight: 800; letter-spacing: -.02em; }
    .hero p { color: #c4d2e0; max-width: 440px; line-height: 1.6; margin: 0; }
    .hero small { color: #8fa6bd; }
    .panel { display: grid; place-items: center; padding: 32px; }
    form { width: min(400px, 100%); background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 32px; }
    h2 { font-size: 26px; font-weight: 800; color: var(--navy); }
    .muted { margin: 6px 0 24px; font-size: 14px; }
    .submit { width: 100%; padding: 12px; margin-top: 8px; font-size: 15px; }
    @media (max-width: 860px) { :host { grid-template-columns: 1fr; } .hero { padding: 32px 24px; } .hero h1 { font-size: 28px; } }
  `
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  constructor() {
    if (this.auth.isLoggedIn()) this.router.navigateByUrl(this.auth.homeRoute());
  }

  show(name: 'email' | 'password') { const c = this.form.controls[name]; return c.invalid && (c.touched || c.dirty); }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigateByUrl(this.auth.homeRoute()),
      error: e => {
        this.loading.set(false);
        this.error.set(e.status === 401 ? 'Email ou mot de passe incorrect' : errorMessage(e));
      }
    });
  }
}
