import { Component, computed, input, output } from '@angular/core';
import { Appointment } from '../../core/models/appointment';
import { ymd } from '../../core/util';

@Component({
  selector: 'app-calendar',
  template: `
    <div class="head">
      <button class="btn btn-ghost btn-sm" type="button" aria-label="Mois précédent" (click)="monthChange.emit(-1)"><span class="icon">chevron_left</span></button>
      <strong>{{ label() }}</strong>
      <button class="btn btn-ghost btn-sm" type="button" aria-label="Mois suivant" (click)="monthChange.emit(1)"><span class="icon">chevron_right</span></button>
    </div>
    <div class="grid" role="grid">
      @for (d of dow; track d) { <div class="dow">{{ d }}</div> }
      @for (c of cells(); track c.key) {
        <button type="button" class="cell" [class.other]="!c.inMonth" [class.sel]="c.key === selectedKey()" [class.today]="c.key === todayKey" (click)="daySelected.emit(c.date)" [attr.aria-label]="c.key + ', ' + c.count + ' rendez-vous'">
          <span class="n">{{ c.date.getDate() }}</span>
          @if (c.count) { <span class="dot">{{ c.count }}</span> }
        </button>
      }
    </div>
  `,
  styles: `
    .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 16px; color: var(--navy); }
    .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
    .dow { text-align: center; font-size: 12px; font-weight: 700; color: var(--muted); padding: 4px 0; }
    .cell { position: relative; aspect-ratio: 1.15; border: 1px solid var(--line); background: #fff; border-radius: 10px; cursor: pointer; font: 600 14px 'Manrope', sans-serif; color: var(--ink); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; }
    .cell:hover { background: var(--bg); }
    .cell.other { color: #b4c0cc; background: #fafbfd; }
    .cell.today .n { color: var(--teal); text-decoration: underline; }
    .cell.sel { background: var(--teal); border-color: var(--teal); color: #fff; }
    .cell.sel .n { color: #fff; }
    .dot { font-size: 11px; font-weight: 700; background: var(--teal-soft); color: var(--teal); border-radius: 999px; padding: 0 7px; }
    .cell.sel .dot { background: rgba(255,255,255,.22); color: #fff; }
  `
})
export class Calendar {
  appointments = input<Appointment[]>([]);
  month = input.required<Date>();
  selected = input.required<Date>();
  daySelected = output<Date>();
  monthChange = output<number>();
  dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  todayKey = ymd(new Date());
  selectedKey = computed(() => ymd(this.selected()));
  label = computed(() => this.month().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

  cells = computed(() => {
    const m = this.month();
    const counts = new Map<string, number>();
    for (const a of this.appointments()) {
      if (a.status === 'CANCELLED') continue;
      const k = a.startAt.slice(0, 10);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const first = new Date(m.getFullYear(), m.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // semaine commençant le lundi
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(m.getFullYear(), m.getMonth(), 1 - offset + i);
      const key = ymd(date);
      return { date, key, inMonth: date.getMonth() === m.getMonth(), count: counts.get(key) ?? 0 };
    });
  });
}
