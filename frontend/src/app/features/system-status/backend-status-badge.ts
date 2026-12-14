import { Component, computed } from '@angular/core';
import { BackendStatus, injectBackendHealth } from './inject-backend-health';

const LABELS: Record<BackendStatus, string> = {
  checking: 'Đang kiểm tra máy chủ…',
  waking: 'Đang đánh thức máy chủ (có thể mất ~1 phút)…',
  up: 'Máy chủ: hoạt động',
  down: 'Máy chủ: không phản hồi',
};

/**
 * Component "ngốc" (presentational) — toàn bộ logic nằm trong hook.
 * OnPush là mặc định từ Angular 22 nên không cần khai báo changeDetection.
 */
@Component({
  selector: 'app-backend-status-badge',
  template: `
    <span class="dot" aria-hidden="true"></span>
    <span>{{ label() }}</span>
    @if (health.status() === 'down') {
      <button type="button" (click)="health.reload()">Thử lại</button>
    }
  `,
  host: {
    role: 'status',
    'aria-live': 'polite',
    '[attr.data-status]': 'health.status()',
  },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
    }
    .dot {
      width: 0.625rem;
      height: 0.625rem;
      border-radius: 50%;
      background: var(--status-color, #9ca3af);
    }
    :host([data-status='up']) {
      --status-color: #16a34a;
    }
    :host([data-status='down']) {
      --status-color: #dc2626;
    }
    :host([data-status='waking']) {
      --status-color: #d97706;
    }
    button {
      font: inherit;
      cursor: pointer;
    }
  `,
})
export class BackendStatusBadge {
  protected readonly health = injectBackendHealth();
  protected readonly label = computed(() => LABELS[this.health.status()]);
}
