import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AdminSnapshot } from '../models/admin.models';
import { MOCK_ADMIN_SNAPSHOT } from '../models/mock-data';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  /** Replace these observables with HttpClient requests when the backend is available. */
  getSnapshot(): Observable<AdminSnapshot> {
    return of(MOCK_ADMIN_SNAPSHOT);
  }
}
