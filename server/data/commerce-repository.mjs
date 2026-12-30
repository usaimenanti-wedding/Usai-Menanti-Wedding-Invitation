/** Ledger stays inside the existing service-role-only Supabase document.
 * The envelope has its own revision so application-only edits can be merged. */
export class CommerceRepository {
  constructor(repository) {
    this.repository = repository;
  }
  async load() {
    const { data } = await this.repository.load();
    const ledger = data.commerce;
    if (!ledger || !Number.isSafeInteger(ledger.revision) || !validCommerceState(ledger.data))
      throw Object.assign(Error("Penyimpanan transaksi belum dimigrasikan."), { status: 503 });
    return structuredClone(ledger);
  }
  async commit(expectedRevision, data) {
    if (!validCommerceState(data))
      throw Object.assign(Error("Data transaksi tidak valid."), { status: 400 });
    for (let attempt = 0; attempt < 3; attempt++) {
      const current = await this.repository.load();
      if (current.data.commerce?.revision !== expectedRevision)
        throw Object.assign(Error("Data transaksi berubah. Coba lagi."), { status: 409 });
      current.data.commerce = { revision: expectedRevision + 1, data: structuredClone(data) };
      try {
        await this.repository.commit(current.revision, current.data);
        return expectedRevision + 1;
      } catch (error) {
        if (error.status !== 409 || attempt === 2) throw error;
      }
    }
  }
}
export function validCommerceState(state) {
  return (
    state && ["orders", "users", "sessions", "entitlements"].every((k) => Array.isArray(state[k]))
  );
}
export async function attachCommerceRepository(commerce, repository) {
  const loaded = await repository.load();
  commerce.state = loaded.data;
  let revision = loaded.revision,
    dirty = false;
  commerce.save = () => {
    dirty = true;
  };
  commerce.flush = async () => {
    if (!dirty) return;
    revision = await repository.commit(revision, commerce.state);
    dirty = false;
  };
  return commerce;
}
