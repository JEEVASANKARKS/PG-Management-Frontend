export interface DemoAccount {
  label: string;
  email: string;
  password: string;
  userId: string;
}

export const environment = {
  demoMode: true,
  production: false,
  demoAccounts: [
    { label: 'Admin', email: 'admin@demo.pg', password: 'demo1234', userId: 'usr_admin' },
    { label: 'Manager', email: 'manager@demo.pg', password: 'demo1234', userId: 'usr_manager_a' },
    { label: 'Tenant', email: 'tenant@demo.pg', password: 'demo1234', userId: 'usr_tenant_1' },
  ] satisfies DemoAccount[],
} as const;
