import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SpenndlyAiService } from '@features/rag-copilot/spenndly-ai.service';
import { AuthVaultService } from '@features/auth-vault/auth-vault.service';
import { HolidayEngineService } from '@shared/lib/holiday-engine.service';

@Component({
  selector: 'app-ai-copilot-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="p-5 rounded-3xl bg-white dark:bg-[#181B22] border border-stone-200 dark:border-stone-800 space-y-4">
      <div>
        <h2 class="text-base font-extrabold">Spenndly AI Assistant</h2>
        <p class="text-xs text-stone-500">Scoped exclusively to {{ auth.currentUser()?.firstName }}'s vault</p>
      </div>

      <div class="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        @for (msg of messages(); track $index) {
          <div [style.background-color]="msg.sender === 'user' ? holiday.activeTheme().accentHex : ''"
               [class]="msg.sender === 'user' ? 'ml-8 text-white' : 'mr-6 bg-stone-100 dark:bg-stone-900 text-stone-800 dark:text-stone-200'"
               class="p-3 rounded-2xl text-xs leading-relaxed">
            {{ msg.text }}
          </div>
        }
      </div>

      <div class="flex flex-wrap gap-1.5">
        @for (chip of quickPrompts; track chip) {
          <button (click)="sendPrompt(chip)" class="px-3 py-1.5 rounded-full bg-stone-100 dark:bg-stone-800 text-xs font-semibold">{{ chip }}</button>
        }
      </div>

      <form (ngSubmit)="sendPrompt(draft)" class="flex gap-2">
        <input type="text" [(ngModel)]="draft" name="prompt" placeholder="Ask about spend, top category, or friends..." class="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-xs" />
        <button type="submit" [style.background-color]="holiday.activeTheme().accentHex" class="px-4 py-2.5 rounded-xl text-white text-xs font-bold">Ask</button>
      </form>
    </div>
  `
})
export class AiCopilotPageComponent {
  private readonly ai = inject(SpenndlyAiService);
  readonly auth = inject(AuthVaultService);
  readonly holiday = inject(HolidayEngineService);
  draft = '';
  readonly quickPrompts = ['Which category has highest spend?', 'How much do friends owe me?', 'What is my safe daily spend?'];
  readonly messages = signal<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: `Hi ${this.auth.currentUser()?.firstName ?? 'there'}! Ask about your expenses, top spending category, or Splitwise balances.` }
  ]);

  sendPrompt(text: string): void {
    const clean = text.trim();
    if (!clean) return;
    const res = this.ai.ask(clean);
    this.messages.update((m) => [...m, { sender: 'user', text: clean }, { sender: 'ai', text: res.reply }]);
    this.draft = '';
  }
}
