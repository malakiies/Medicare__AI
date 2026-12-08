import { Component, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { Role } from '../core/models/user';

interface NavItem { path: string; label: string; icon: string; roles: Role[]; }

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="brand"><span class="cross">✚</span> MediCare AI<small>HEALTHCARE MANAGEMENT</small></div>
    <nav aria-label="Navigation principale">
      @for (item of items; track item.path) {
        @if (visible(item)) {
          <a [routerLink]="item.path" routerLinkActive="active" (click)="navigated.emit()">
            <span class="icon">{{ item.icon }}</span>{{ item.label }}
          </a>
        }
      }
    </nav>
    <div class="foot">Données fictives — démonstration</div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; height: 100%; background: var(--navy); color: #fff; padding: 22px 14px; }
    .brand { font-size: 21px; font-weight: 800; padding: 0 10px 22px; letter-spacing: -.01em; }
    .brand .cross { color: #5fd0d0; margin-right: 4px; }
    .brand small { display: block; font-size: 10.5px; font-weight: 600; letter-spacing: .12em; color: #8fa6bd; margin-top: 4px; }
    nav { display: flex; flex-direction: column; gap: 4px; }
    a { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 10px; color: #c4d2e0; text-decoration: none; font-weight: 600; font-size: 14.5px; }
    a:hover { background: rgba(255,255,255,.07); color: #fff; }
    a.active { background: var(--teal); color: #fff; }
    .foot { margin-top: auto; font-size: 11.5px; color: #7f97ae; padding: 0 10px; }
  `
})
export class Sidebar {
  auth = inject(AuthService);
  navigated = output<void>();
  visible(item: NavItem) { return this.auth.hasRole(...item.roles); }
  items: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard', roles: ['ADMIN'] },
    { path: '/patients', label: 'Patients', icon: 'groups', roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
    { path: '/doctors', label: 'Doctors', icon: 'stethoscope', roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
    { path: '/appointments', label: 'Appointments', icon: 'calendar_month', roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
    { path: '/documents', label: 'Documents', icon: 'description', roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
    { path: '/ai-assistant', label: 'AI Assistant', icon: 'smart_toy', roles: ['ADMIN', 'DOCTOR', 'SECRETARY'] },
    { path: '/users', label: 'Users', icon: 'manage_accounts', roles: ['ADMIN'] },
    { path: '/audit', label: 'Audit log', icon: 'history', roles: ['ADMIN'] }
  ];
}
