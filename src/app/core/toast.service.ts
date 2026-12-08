import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  kind: 'success' | 'danger' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private counter = 1;

  show(text: string, kind: Toast['kind'] = 'success') {
    const toast: Toast = { id: this.counter++, text, kind };
    this.toasts.update((items) => [...items, toast]);
    setTimeout(() => this.dismiss(toast.id), 4500);
  }

  success(text: string) {
    this.show(text, 'success');
  }

  error(text: string) {
    this.show(text, 'danger');
  }

  info(text: string) {
    this.show(text, 'info');
  }

  dismiss(id: number) {
    this.toasts.update((items) => items.filter((t) => t.id !== id));
  }
}
