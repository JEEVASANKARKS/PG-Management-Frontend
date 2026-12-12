import { MockDb, StorageLike } from '@mocks/db';

class TestStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe('MockDb', () => {
  it('persists typed collections and resets them', () => {
    const storage = new TestStorage();
    const first = new MockDb(storage);
    first.insert('users', { email: 'admin@example.test', id: 'usr_1', name: 'Admin', role: 'admin' });

    const second = new MockDb(storage);
    expect(second.get('users')).toHaveLength(1);

    second.resetDb();
    expect(second.get('users')).toEqual([]);
    expect(new MockDb(storage).get('users')).toEqual([]);
  });

  it('applies multiple changes as one persisted batch', () => {
    const db = new MockDb(new TestStorage());

    db.batchApply((collections) => {
      collections.users.push({ email: 'one@example.test', id: 'usr_1', name: 'One', role: 'admin' });
      collections.users.push({ email: 'two@example.test', id: 'usr_2', name: 'Two', role: 'manager' });
    });

    expect(db.get('users').map((user) => user.id)).toEqual(['usr_1', 'usr_2']);
  });
});
