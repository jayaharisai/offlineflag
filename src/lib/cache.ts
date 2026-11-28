/**
 * A small in-memory cache for hot, read-mostly data (server only). Each process has its own copy, so
 * entries are kept for seconds, never for long. `load` also makes concurrent misses share one fetch:
 * when thousands of requests ask for the same missing value at once, the loader runs once.
 */
type Entry<Value> = { value: Value; expires: number };

export class TtlCache<Value> {
  private readonly entries = new Map<string, Entry<Value>>();
  private readonly loading = new Map<string, Promise<Value>>();

  constructor(
    private readonly maxEntries: number,
    private readonly defaultTtlMs: number,
  ) {}

  get(key: string): Value | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expires <= Date.now()) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: Value, ttlMs = this.defaultTtlMs): void {
    // Spread expiry by up to 10% so entries made together do not all expire (and reload) together.
    const expires = Date.now() + ttlMs * (0.9 + Math.random() * 0.1);
    if (this.entries.size >= this.maxEntries && !this.entries.has(key)) {
      // Drop the oldest entry; Map keeps insertion order.
      const oldest = this.entries.keys().next();
      if (!oldest.done) this.entries.delete(oldest.value);
    }
    this.entries.set(key, { value, expires });
  }

  delete(key: string): void {
    this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }

  /** Returns the cached value, or runs `loader` once for everyone waiting and caches the result. */
  async load(key: string, loader: () => Promise<Value>, ttlMs?: (value: Value) => number): Promise<Value> {
    const cached = this.get(key);
    if (cached !== undefined) return cached;
    const running = this.loading.get(key);
    if (running) return running;

    const promise = loader()
      .then((value) => {
        this.set(key, value, ttlMs?.(value));
        return value;
      })
      .finally(() => this.loading.delete(key));
    this.loading.set(key, promise);
    return promise;
  }
}
