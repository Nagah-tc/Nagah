import { adminDb } from '../firebaseAdmin';

export class BaseRepository<T extends { id: string }> {
  private cache: { data: T[]; timestamp: number } | null = null;
  private ttlMs: number = 20000; // 20 seconds TTL cache

  constructor(public collectionName: string) {}

  public invalidateCache(): void {
    this.cache = null;
  }

  async getAll(forceRefresh = false): Promise<T[]> {
    const now = Date.now();
    if (!forceRefresh && this.cache && (now - this.cache.timestamp < this.ttlMs)) {
      return this.cache.data;
    }

    try {
      const snap = await adminDb.collection(this.collectionName).get();
      const list: T[] = [];
      snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as T));
      this.cache = { data: list, timestamp: now };
      return list;
    } catch (err) {
      // Serve stale cache fallback if available during network or quota glitches
      if (this.cache) {
        console.warn(`[BaseRepository:${this.collectionName}] Firestore read failed, serving stale cache fallback.`);
        return this.cache.data;
      }
      throw err;
    }
  }

  async getById(id: string): Promise<T | null> {
    if (this.cache) {
      const found = this.cache.data.find(item => item.id === id);
      if (found) return found;
    }
    const snap = await adminDb.collection(this.collectionName).doc(id).get();
    if (!snap.exists) return null;
    return { id: snap.id, ...snap.data() } as T;
  }

  async create(id: string, data: Partial<T>): Promise<T> {
    const docData = { ...data, id };
    await adminDb.collection(this.collectionName).doc(id).set(docData);
    this.invalidateCache();
    return docData as T;
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    await adminDb.collection(this.collectionName).doc(id).set(data, { merge: true });
    this.invalidateCache();
    const updated = await this.getById(id);
    return updated as T;
  }

  async delete(id: string): Promise<void> {
    await adminDb.collection(this.collectionName).doc(id).delete();
    this.invalidateCache();
  }

  async deleteAll(): Promise<void> {
    const snap = await adminDb.collection(this.collectionName).get();
    const batch = adminDb.batch();
    snap.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    this.invalidateCache();
  }

  async query(conditions: { field: string, operator: any, value: any }[]): Promise<T[]> {
    let q: any = adminDb.collection(this.collectionName);
    for (const cond of conditions) {
      q = q.where(cond.field, cond.operator, cond.value);
    }
    const snap = await q.get();
    const list: T[] = [];
    snap.forEach((doc: any) => list.push({ id: doc.id, ...doc.data() } as T));
    return list;
  }
}
