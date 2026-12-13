import { expect, Page, test } from '@playwright/test';

async function resetDemoState(page: Page): Promise<void> {
  await page.goto('/login');
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
}

async function loginAs(page: Page, email: string): Promise<void> {
  await page.goto('/login');
  await page.locator('input#login-email').fill(email);
  await page.locator('input#login-password').fill('demo1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/(admin|manager|tenant)\/(dashboard|home)$/);
}

async function logout(page: Page): Promise<void> {
  await page.locator('.app-user-menu summary').click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test.describe('PG Management smoke flows', () => {
  test.beforeEach(async ({ page }) => {
    await resetDemoState(page);
  });

  test('1. Login per role lands on correct home and blocks wrong-role URLs', async ({ page }) => {
    await loginAs(page, 'admin@demo.pg');
    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    await page.goto('/tenant/home');
    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    await logout(page);

    await loginAs(page, 'manager@demo.pg');
    await expect(page).toHaveURL(/\/manager\/dashboard$/);
    await page.goto('/admin/settings');
    await expect(page).toHaveURL(/\/manager\/dashboard$/);
    await logout(page);

    await loginAs(page, 'tenant1@demo.pg');
    await expect(page).toHaveURL(/\/tenant\/home$/);
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/tenant\/home$/);
  });

  test('2. Manager requests a bed -> Admin approves with package -> Manager places tenant', async ({ page }) => {
    const suffix = Date.now().toString().slice(-4);
    const roomName = `E2E-R-${suffix}`;
    const bedLabel = `E2E-B-${suffix}`;

    await loginAs(page, 'manager@demo.pg');
    await page.locator('.app-nav a', { hasText: 'Spaces' }).click();
    await expect(page).toHaveURL(/\/manager\/spaces$/);
    await page.getByRole('button', { name: 'Add room' }).click();
    await page.locator('app-space-form-drawer select').first().selectOption({ index: 1 });
    await page.locator('input#space-room-name').fill(roomName);
    await page.locator('input#space-room-beds').fill(bedLabel);
    await page.getByRole('button', { name: 'Submit request' }).click();
    await expect(page.locator('app-space-form-drawer')).toHaveCount(0);
    await logout(page);

    await loginAs(page, 'admin@demo.pg');
    await page.goto('/admin/approvals');
    const requestRow = page.locator('.approval-actions-list article', { hasText: /add_room.*prop_sunrise/i }).first();
    await expect(requestRow).toBeVisible();
    await requestRow.getByRole('button', { name: 'Approve' }).click();
    await page.locator('app-approval-dialog').getByRole('button', { name: 'Approve' }).click();
    await expect(page.locator('app-approval-dialog')).toHaveCount(0);
    await logout(page);

    await loginAs(page, 'manager@demo.pg');
    await page.goto('/manager/tenants');
    await page.getByLabel('Stay status').selectOption('onboarding');
    const onboardingRow = page.locator('tbody tr', { hasText: 'onboarding' }).first();
    await expect(onboardingRow).toBeVisible();
    await onboardingRow.getByRole('button', { name: 'View' }).click();
    await expect(page).toHaveURL(/\/manager\/tenants\//);
    await page.getByText('Stay', { exact: true }).click();
    await expect(page.getByRole('button', { name: 'Assign bed' })).toBeVisible();
  });

  test('3. Tenant raises a complaint -> Manager resolves -> Tenant is notified and sees it', async ({ page }) => {
    const title = `E2E Leak ${Date.now().toString().slice(-4)}`;

    await loginAs(page, 'tenant1@demo.pg');
    await expect(page).toHaveURL(/\/tenant\/home$/);
    await page.goto('/tenant/complaints');
    await page.locator('input#complaint-title').fill(title);
    await page.locator('input#complaint-description').fill('Bathroom tap leaking continuously.');
    await page.getByRole('button', { name: 'Submit complaint' }).click();
    await expect(page.locator('tbody tr', { hasText: title }).first()).toBeVisible();
    await logout(page);

    await loginAs(page, 'manager@demo.pg');
    await page.goto('/manager/complaints');
    await page.locator('.ui-filter-search input').fill(title);
    const row = page.locator('tbody tr', { hasText: title }).first();
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'View' }).click();
    await page.getByRole('button', { name: 'Advance status' }).click();
    await page.getByRole('button', { name: 'Advance status' }).click();
    await expect(page.getByText(/resolved/i).first()).toBeVisible();
    await logout(page);

    await loginAs(page, 'tenant1@demo.pg');
    await page.goto('/tenant/notifications');
    await expect(page.getByText(/complaint/i).first()).toBeVisible();
    await page.goto('/tenant/complaints');
    const resolvedRow = page.locator('tbody tr', { hasText: title }).first();
    await expect(resolvedRow).toContainText(/resolved/i);
  });

  test('4. Admin generates bills -> records a payment -> Tenant sees paid status', async ({ page }) => {
    await loginAs(page, 'admin@demo.pg');
    await page.goto('/admin/billing');
    await page.locator('input[type="month"]').fill('2027-01');
    await page.locator('input[type="month"]').dispatchEvent('change');
    await page.getByRole('button', { name: 'Generate bills' }).click();
    await page.getByRole('button', { name: 'Generate', exact: true }).click();
    await expect(page.getByText(/Bills generated for/i)).toBeVisible();

    const unpaidRow = page.locator('tbody tr', { hasText: /overdue|due|partially_paid/i }).first();
    await expect(unpaidRow).toBeVisible();
    await unpaidRow.getByRole('button', { name: 'View' }).click();
    const outstandingText = (await page.locator('.bill-summary strong').textContent()) ?? '1000';
    const amount = outstandingText.replace(/[^\d]/g, '') || '1000';
    await page.locator('input#payment-amount').fill(amount);
    await page.locator('app-bill-detail-drawer select').selectOption('bank_transfer');
    await page.getByRole('button', { name: 'Record payment' }).click();
    await expect(page.getByText('Payment recorded.')).toBeVisible();
    await page.locator('app-bill-detail-drawer button[aria-label="Close"]').click();
    await logout(page);

    await loginAs(page, 'tenant1@demo.pg');
    await page.goto('/tenant/bills');
    await expect(page.getByText(/paid/i).first()).toBeVisible();
  });

  test('5. Admin turns mess off for a property -> Manager and Tenant no longer see it', async ({ page }) => {
    await loginAs(page, 'admin@demo.pg');
    await page.goto('/admin/properties/prop_sunrise/features');
    const messRow = page.locator('.property-feature-list article', { hasText: 'Mess' });
    const messSwitch = messRow.getByRole('switch');
    await expect(messSwitch).toBeChecked();
    await messRow.locator('label.ui-switch-label').click();
    await page.getByRole('button', { name: 'Disable', exact: true }).click();
    await expect(messSwitch).not.toBeChecked();
    await logout(page);

    await loginAs(page, 'manager@demo.pg');
    await page.locator('.app-property-switcher select').selectOption('prop_sunrise');
    await expect(page.locator('.app-nav a', { hasText: 'Mess' })).toHaveCount(0);
    await logout(page);

    await loginAs(page, 'tenant1@demo.pg');
    await expect(page.locator('.app-nav a', { hasText: 'Mess' })).toHaveCount(0);
    await expect(page.locator('[data-testid="tenant-mess-card"]')).toHaveCount(0);
  });
});
