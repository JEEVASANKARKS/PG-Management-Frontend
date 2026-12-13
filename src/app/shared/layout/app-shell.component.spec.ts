import { shellNavItems } from './app-shell.component';

describe('app shell navigation', () => {
  it('returns role-specific admin navigation', () => {
    const items = shellNavItems('admin', ['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit']);
    expect(items.some((item) => item.path === 'dashboard')).toBe(true);
    expect(items.some((item) => item.path === 'mess')).toBe(true);
  });

  it('hides feature items when their feature is disabled', () => {
    const items = shellNavItems('manager', []);
    expect(items.some((item) => item.path === 'mess')).toBe(false);
    expect(items.some((item) => item.path === 'dashboard')).toBe(true);
  });

  it('does not expose gate pass to roles outside the visitor feature', () => {
    const tenantItems = shellNavItems('tenant', ['visitors']);
    expect(tenantItems.some((item) => item.path === 'gate-pass')).toBe(true);

    const tenantWithoutVisitor = shellNavItems('tenant', []);
    expect(tenantWithoutVisitor.some((item) => item.path === 'gate-pass')).toBe(false);
  });
});
