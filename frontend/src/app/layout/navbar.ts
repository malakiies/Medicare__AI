import { Component, inject, output, signal } from '@angular/core';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { initials } from '../core/util';

@Component({
  selector: 'app-navbar',
  template: `
    <button class="menu icon" type="button" aria-label="Ouvrir le menu" (click)="toggle.emit()">menu</button>
    <h2>{{ title() }}</h2>
    <div class="user">
      <div class="who"><strong>{{ auth.user()?.fullName }}</strong><span>{{ auth.user()?.role }}</span></div>
      <span class="avatar" aria-hidden="true">{{ initials(auth.user()?.fullName ?? '') }}</span>
      <button class="btn btn-ghost btn-sm" type="button" (click)="auth.logout()"><span class="icon">logout</span> Logout</button>
    </div>
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 12px; height: 64px; padding: 0 28px; background: #fff; border-bottom: 1px solid var(--line); }
    h2 { font-size: 17px; font-weight: 700; color: var(--navy); }
    .user { margin-left: auto; display: flex; align-items: center; gap: 12px; }
    .who { display: flex; flex-direction: column; text-align: right; font-size: 13px; line-height: 1.25; }
    .who span { color: var(--muted); font-size: 11.5px; font-weight: 600; letter-spacing: .06em; }
    .avatar { width: 38px; height: 38px; border-radius: 50%; background: var(--teal-soft); color: var(--teal); display: grid; place-items: center; font-weight: 800; font-size: 13px; }
    .menu { display: none; background: none; border: 0; cursor: pointer; color: var(--navy); font-size: 26px; }
    @media (max-width: 900px) { .menu { display: inline-block; } .who { display: none; } :host { padding: 0 14px; } }
  `
})
export class Navbar {
  auth = inject(AuthService);
  initials = initials;
  toggle = output<void>();
  title = signal('');

  constructor() {
    const router = inject(Router);
    const read = () => {
      let r: ActivatedRouteSnapshot = router.routerState.snapshot.root;
      while (r.firstChild) r = r.firstChild;
      this.title.set(r.title ?? '');
    };
    router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(read);
    read();
  }
}
