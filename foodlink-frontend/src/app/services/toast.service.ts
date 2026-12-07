import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  toasts$ = this.toastsSubject.asObservable();
  private counter = 0;

  show(text: string, type: 'success' | 'error' | 'info' = 'info', durationMs: number = 4000) {
    const id = ++this.counter;
    const current = this.toastsSubject.getValue();
    this.toastsSubject.next([...current, { id, text, type }]);

    setTimeout(() => {
      this.remove(id);
    }, durationMs);
  }

  success(text: string, durationMs: number = 4000) {
    this.show(text, 'success', durationMs);
  }

  error(text: string, durationMs: number = 5000) {
    this.show(text, 'error', durationMs);
  }

  info(text: string, durationMs: number = 4000) {
    this.show(text, 'info', durationMs);
  }

  remove(id: number) {
    const current = this.toastsSubject.getValue().filter(t => t.id !== id);
    this.toastsSubject.next(current);
  }
}
