import { TestBed } from '@angular/core/testing';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  it('queues and dismisses feedback', () => {
    const service = TestBed.inject(ToastService);
    const id = service.success('Saved');
    expect(service.toasts().map((toast) => toast.message)).toEqual(['Saved']);
    service.dismiss(id);
    expect(service.toasts()).toEqual([]);
  });
});
