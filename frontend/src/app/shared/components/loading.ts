import { Component } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading',
  imports: [MatProgressSpinnerModule],
  template: `<div class="wrap" role="status" aria-label="Chargement"><mat-spinner diameter="32" /></div>`,
  styles: `.wrap { display: grid; place-items: center; padding: 36px; }`
})
export class Loading {}
