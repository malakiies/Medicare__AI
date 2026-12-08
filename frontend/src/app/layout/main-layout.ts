import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Sidebar, Navbar],
  template: `
    <app-sidebar class="side" [class.open]="open()" (navigated)="open.set(false)" />
    @if (open()) { <div class="scrim" (click)="open.set(false)"></div> }
    <div class="main">
      <app-navbar (toggle)="open.set(!open())" />
      <main><router-outlet /></main>
    </div>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 250px 1fr; min-height: 100vh; }
    .side { position: sticky; top: 0; height: 100vh; }
    .main { min-width: 0; display: flex; flex-direction: column; }
    main { flex: 1; }
    .scrim { display: none; }
    @media (max-width: 900px) {
      :host { display: block; }
      .side { position: fixed; z-index: 30; width: 250px; transform: translateX(-100%); transition: transform .2s; }
      .side.open { transform: none; }
      .scrim { display: block; position: fixed; inset: 0; background: rgba(16,43,67,.45); z-index: 20; }
    }
  `
})
export class MainLayout {
  open = signal(false);
}
