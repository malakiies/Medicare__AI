import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../core/services/ai.service';
import { AuthService } from '../../core/services/auth.service';
import { errorMessage } from '../../core/util';

interface Msg { role: 'user' | 'ai' | 'error'; text: string; draft?: boolean; }
type Mode = 'chat' | 'summarize';

@Component({
  selector: 'app-ai-assistant',
  imports: [FormsModule],
  template: `
    <div class="page narrow">
      <div class="page-head">
        <div><h1>MediCare Assistant</h1><p>Administrative tasks only — aucun avis médical.</p></div>
        @if (auth.hasRole('ADMIN')) { <button class="btn btn-ghost" type="button" (click)="report()" [disabled]="loading()"><span class="icon">summarize</span> Weekly report</button> }
      </div>
      <div class="card chat">
        <div class="modes" role="tablist">
          <button type="button" role="tab" [attr.aria-selected]="mode() === 'chat'" [class.on]="mode() === 'chat'" (click)="mode.set('chat')">Chat</button>
          <button type="button" role="tab" [attr.aria-selected]="mode() === 'summarize'" [class.on]="mode() === 'summarize'" (click)="mode.set('summarize')">Summarize a text</button>
        </div>
        <div class="log" #log aria-live="polite">
          <div class="msg ai">Hello! How can I help? <small>Administrative tasks only.</small></div>
          @for (m of messages(); track $index) {
            <div class="msg" [class]="'msg ' + m.role">{{ m.text }}
              @if (m.draft) { <small>Brouillon IA — à valider par un humain avant toute action.</small> }
            </div>
          }
          @if (loading()) { <div class="msg ai typing" role="status">Réflexion en cours…</div> }
        </div>
        <form (ngSubmit)="send()">
          <textarea [(ngModel)]="text" name="text" rows="3" maxlength="12000" [disabled]="loading()"
            [placeholder]="mode() === 'chat' ? 'Type a message...' : 'Collez un document administratif fictif à résumer...'"
            (keydown.enter)="onEnter($any($event))" aria-label="Message"></textarea>
          <div class="bar"><span class="muted">{{ text.length }}/12000 · Entrée pour envoyer, Maj+Entrée pour une nouvelle ligne</span>
            <button class="btn btn-primary" type="submit" [disabled]="loading() || !text.trim()">{{ mode() === 'chat' ? 'Send' : 'Summarize' }}</button></div>
        </form>
      </div>
      <p class="muted warn">N'envoyez jamais de données réelles de patients. Cet assistant ne fournit ni diagnostic, ni prescription.</p>
    </div>
  `,
  styles: `
    .narrow { max-width: 820px; }
    .chat { display: flex; flex-direction: column; gap: 14px; }
    .modes { display: flex; gap: 6px; background: var(--bg); padding: 4px; border-radius: 10px; width: fit-content; }
    .modes button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; font: 600 13px 'Manrope', sans-serif; color: var(--muted); cursor: pointer; }
    .modes button.on { background: #fff; color: var(--navy); box-shadow: 0 1px 2px rgba(16,43,67,.1); }
    .log { display: flex; flex-direction: column; gap: 10px; min-height: 280px; max-height: 52vh; overflow-y: auto; padding: 4px; }
    .msg { max-width: 86%; padding: 12px 14px; border-radius: 14px; font-size: 14.5px; line-height: 1.55; white-space: pre-wrap; }
    .msg small { display: block; margin-top: 6px; font-size: 12px; font-weight: 600; opacity: .8; }
    .msg.ai { background: var(--teal-soft); align-self: flex-start; border-bottom-left-radius: 4px; }
    .msg.user { background: var(--navy); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
    .msg.error { background: #fbe6e8; color: var(--error); align-self: flex-start; }
    .typing { opacity: .7; font-style: italic; }
    textarea { width: 100%; resize: vertical; border: 1px solid #cdd7e2; border-radius: 12px; padding: 12px; font: 14.5px 'Manrope', sans-serif; }
    textarea:focus { outline: 2px solid var(--teal); border-color: var(--teal); }
    .bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 10px; font-size: 12px; }
    .warn { font-size: 12.5px; margin-top: 14px; }
  `
})
export class AiAssistant {
  private ai = inject(AiService);
  auth = inject(AuthService);
  mode = signal<Mode>('chat');
  messages = signal<Msg[]>([]);
  loading = signal(false);
  text = '';
  private log = viewChild<ElementRef<HTMLElement>>('log');

  onEnter(e: KeyboardEvent) { if (!e.shiftKey) { e.preventDefault(); this.send(); } }

  send() {
    const t = this.text.trim();
    if (!t || this.loading()) return;
    this.push({ role: 'user', text: t });
    this.text = '';
    this.run(this.mode() === 'chat' ? this.ai.chat(t) : this.ai.summarize(t));
  }

  report() {
    this.push({ role: 'user', text: 'Générer le rapport administratif de la semaine' });
    this.run(this.ai.report());
  }

  private run(obs: ReturnType<AiService['chat']>) {
    this.loading.set(true);
    obs.subscribe({
      next: r => { this.loading.set(false); this.push({ role: 'ai', text: r.response, draft: r.requiresHumanValidation }); },
      error: e => { this.loading.set(false); this.push({ role: 'error', text: errorMessage(e) }); }
    });
  }

  private push(m: Msg) {
    this.messages.update(l => [...l, m]);
    queueMicrotask(() => { const el = this.log()?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }
}
