import { Component, EventEmitter, Input, Output, QueryList, ViewChildren, ElementRef } from '@angular/core';

@Component({
  selector: 'app-pin-input',
  standalone: true,
  template: `
    <div class="grid grid-cols-4 gap-2" (paste)="onPaste($event)">
      @for (idx of indices; track idx) {
        <div class="relative">
          <input
            #pinBox
            type="password"
            inputmode="numeric"
            maxlength="1"
            autocomplete="one-time-code"
            [value]="digits[idx]"
            (input)="onDigitInput(idx, $event)"
            (keydown)="onKeyDown(idx, $event)"
            placeholder="*"
            aria-label="PIN digit"
            class="w-full h-11 rounded-xl border border-stone-300 dark:border-stone-700 bg-transparent text-center font-mono text-xl font-extrabold focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/20 outline-none placeholder:text-stone-400" />
          @if (digits[idx]) {
            <span class="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-xl font-extrabold bg-white dark:bg-[#181B22] rounded-xl border border-[#1B4332] text-[#1B4332] dark:text-emerald-400">
              *
            </span>
          }
        </div>
      }
    </div>
  `
})
export class PinInputComponent {
  @ViewChildren('pinBox') inputs!: QueryList<ElementRef<HTMLInputElement>>;
  @Input() set value(v: string) {
    const clean = (v || '').replace(/\D/g, '').slice(0, 4);
    this.digits = [clean[0] ?? '', clean[1] ?? '', clean[2] ?? '', clean[3] ?? ''];
  }
  @Output() valueChange = new EventEmitter<string>();

  readonly indices = [0, 1, 2, 3];
  digits: string[] = ['', '', '', ''];

  onDigitInput(idx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const digit = input.value.replace(/\D/g, '').slice(-1);
    this.digits[idx] = digit;
    input.value = digit;
    this.emitValue();

    if (digit && idx < 3) {
      this.focusBox(idx + 1);
    }
  }

  onKeyDown(idx: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.digits[idx] && idx > 0) {
      this.digits[idx - 1] = '';
      this.emitValue();
      this.focusBox(idx - 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text')?.replace(/\D/g, '').slice(0, 4) ?? '';
    if (!text) return;
    event.preventDefault();
    this.digits = [text[0] ?? '', text[1] ?? '', text[2] ?? '', text[3] ?? ''];
    this.emitValue();
    this.focusBox(Math.min(3, text.length));
  }

  private focusBox(index: number): void {
    const target = this.inputs?.toArray()[index]?.nativeElement;
    if (target) target.focus();
  }

  private emitValue(): void {
    this.valueChange.emit(this.digits.join(''));
  }
}
