import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  template: `<div class="card"><div class="label"><i [style.background]="color()"></i>{{ label() }}</div><div class="value">{{ value() }}</div></div>`,
  styles: `
    .label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); font-weight: 600; }
    i { width: 5px; height: 16px; border-radius: 3px; display: inline-block; }
    .value { font-size: 36px; font-weight: 800; color: var(--navy); margin-top: 8px; letter-spacing: -.02em; }
  `
})
export class StatCard {
  label = input.required<string>();
  value = input.required<number | string>();
  color = input('#167d83');
}
