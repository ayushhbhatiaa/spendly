import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-captcha-canvas',
  standalone: true,
  template: `
    <div class="flex items-center gap-2">
      <canvas
        #captchaEl
        width="148"
        height="44"
        (click)="refresh()"
        title="Click to refresh CAPTCHA"
        class="rounded-xl border border-stone-300 dark:border-stone-700 cursor-pointer bg-[#F3F2EE] shrink-0">
      </canvas>
      <button
        type="button"
        (click)="refresh()"
        aria-label="Refresh CAPTCHA"
        class="p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="23 4 23 10 17 10"/>
          <polyline points="1 20 1 14 7 14"/>
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
        </svg>
      </button>
    </div>
  `
})
export class CaptchaCanvasComponent implements OnInit {
  @ViewChild('captchaEl', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() codeGenerated = new EventEmitter<string>();

  readonly currentCode = signal<string>('');

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    this.currentCode.set(code);
    this.codeGenerated.emit(code);
    this.draw(code);
  }

  private draw(code: string): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#F3F2EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const colors = ['#1B4332', '#D97706', '#0F766E', '#7C2D12'];
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = colors[i % colors.length] + '55';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 148, Math.random() * 44);
      ctx.lineTo(Math.random() * 148, Math.random() * 44);
      ctx.stroke();
    }

    ctx.font = 'bold 21px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < code.length; i++) {
      ctx.save();
      const x = 18 + i * 25;
      const y = 22 + (Math.random() * 6 - 3);
      const angle = (Math.random() - 0.5) * 0.42;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  }
}
