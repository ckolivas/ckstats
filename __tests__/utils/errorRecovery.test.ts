import { claimErrorReload } from '../../utils/errorRecovery';

describe('claimErrorReload', () => {
  const createStorage = () => {
    const items = new Map<string, string>();
    return () => ({
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
    });
  };
  const now = 1_800_000_000_000;

  it('reloads once, then not again until the cooldown has passed', () => {
    const storage = createStorage();
    const error = new Error('Connection closed.');
    expect(claimErrorReload(error, storage, now)).toBe(true);
    expect(claimErrorReload(error, storage, now + 1000)).toBe(false);
    expect(claimErrorReload(error, storage, now + 5 * 60 * 1000)).toBe(true);
  });

  it('does not reload for errors a reload would not fix', () => {
    const error = new TypeError('x is not a function');
    expect(claimErrorReload(error, createStorage(), now)).toBe(false);
  });

  it('does not reload when storage is blocked', () => {
    const blocked = () => {
      throw new Error('SecurityError');
    };
    expect(claimErrorReload(new Error('Connection closed.'), blocked, now)).toBe(
      false
    );
  });
});
