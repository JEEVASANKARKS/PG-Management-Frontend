import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { MenuDay } from '../../models/admin.models';

@Component({
  selector: 'app-mess-management',
  standalone: true,
  templateUrl: './mess-management.component.html'
})
export class MessManagementComponent {
  readonly state = inject(AdminStateService);
  readonly menuFields: Array<keyof Pick<MenuDay, 'breakfast' | 'lunch' | 'snacks' | 'dinner'>> = ['breakfast', 'lunch', 'snacks', 'dinner'];

  averageRating(): string {
    const menu = this.state.menu();
    return menu.length ? (menu.reduce((total, day) => total + day.rating, 0) / menu.length).toFixed(1) : '0.0';
  }

  displayField(field: string): string {
    return field.charAt(0).toUpperCase() + field.slice(1);
  }

  sumFeedback(total: number, day: MenuDay): number {
    return total + day.feedbackCount;
  }
}
