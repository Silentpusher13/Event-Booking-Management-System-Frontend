import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  template: `
    <div class="toast-stack">
      @for (toast of toasts.toasts(); track toast.id) {
        <div class="toast-card" [class]="'toast-' + toast.kind" role="status">
          <span class="toast-icon">
            <i
              class="bi"
              [class.bi-check-circle-fill]="toast.kind === 'success'"
              [class.bi-exclamation-triangle-fill]="toast.kind === 'danger' || toast.kind === 'warning'"
              [class.bi-info-circle-fill]="toast.kind === 'info'"
            ></i>
          </span>
          <span class="flex-grow-1">{{ toast.text }}</span>
          <button type="button" class="btn-close btn-close-sm" (click)="toasts.dismiss(toast.id)"></button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  readonly toasts = inject(ToastService);
}
