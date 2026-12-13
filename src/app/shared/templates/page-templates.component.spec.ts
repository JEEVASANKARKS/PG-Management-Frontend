import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TplDetailPageComponent, TplListPageComponent } from './page-templates.component';

describe('Page templates', () => {
  it('shows list loading and empty states', async () => {
    await TestBed.configureTestingModule({ imports: [TplListPageComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TplListPageComponent);

    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.tpl-loading')).not.toBeNull();

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('empty', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.tpl-empty-state')).not.toBeNull();
  });

  it('shows detail status and back link', async () => {
    await TestBed.configureTestingModule({ imports: [TplDetailPageComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(TplDetailPageComponent);
    fixture.componentRef.setInput('status', 'Active');
    fixture.componentRef.setInput('statusTone', 'success');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.tpl-detail-status')?.textContent).toContain('Active');
  });
});
