import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-floating-container" *ngIf="(toasts$ | async) as toasts">
      <div *ngFor="let t of toasts" class="toast-alert" [ngClass]="t.type">
        <i *ngIf="t.type === 'success'" class="bi bi-check-circle-fill text-success fs-5"></i>
        <i *ngIf="t.type === 'error'" class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
        <i *ngIf="t.type === 'info'" class="bi bi-info-circle-fill text-primary fs-5"></i>
        <div class="flex-grow-1 font-medium text-sm">{{ t.text }}</div>
        <button class="btn-close btn-close-sm" (click)="remove(t.id)"></button>
      </div>
    </div>
  `
})
export class ToastComponent {
  private toastService = inject(ToastService);
  toasts$ = this.toastService.toasts$;

  remove(id: number) {
    this.toastService.remove(id);
  }
}
