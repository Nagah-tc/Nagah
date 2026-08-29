import { adminDb } from '../firebaseAdmin';
import * as fs from 'fs';
import * as path from 'path';

export class BaseRepository<T extends { id: string }> {
  private cache: { data: T[]; timestamp: number } | null = null;
  private ttlMs: number = 20000; // 20 seconds TTL cache

  constructor(public collectionName: string) {}

  public invalidateCache(): void {
    this.cache = null;
  }

  private loadFromJsonFallback(): T[] {
    try {
      const dbPath = path.join(process.cwd(), 'data', 'database.json');
      if (fs.existsSync(dbPath)) {
        const raw = fs.readFileSync(dbPath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed[this.collectionName] && Array.isArray(parsed[this.collectionName])) {
          return parsed[this.collectionName] as T[];
        }
      }
    } catch (e) {}
    return [];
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
      if (list.length > 0) {
        this.cache = { data: list, timestamp: now };
        return list;
      }
      // If collection is empty in Firestore, check JSON fallback
      const jsonFallback = this.loadFromJsonFallback();
      if (jsonFallback.length > 0) {
        this.cache = { data: jsonFallback, timestamp: now };
        return jsonFallback;
      }
      return list;
    } catch (err) {
      // Serve stale cache or JSON fallback gracefully without noisy warnings
      if (this.cache) {
        return this.cache.data;
      }
      const jsonFallback = this.loadFromJsonFallback();
      if (jsonFallback.length > 0) {
        this.cache = { data: jsonFallback, timestamp: now };
        return jsonFallback;
      }
      return [];
    }
  }

  async getById(id: string): Promise<T | null> {
    if (this.cache) {
      const found = this.cache.data.find(item => item.id === id);
      if (found) return found;
    }
    try {
      const snap = await adminDb.collection(this.collectionName).doc(id).get();
      if (!snap.exists) {
        const all = await this.getAll();
        return all.find(item => item.id === id) || null;
      }
      return { id: snap.id, ...snap.data() } as T;
    } catch (err) {
      const all = await this.getAll();
      return all.find(item => item.id === id) || null;
    }
  }

  async create(id: string, data: Partial<T>): Promise<T> {
    const docData = { ...data, id };
    try {
      await adminDb.collection(this.collectionName).doc(id).set(docData);
    } catch (e) {}
    this.invalidateCache();
    return docData as T;
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    try {
      await adminDb.collection(this.collectionName).doc(id).set(data, { merge: true });
    } catch (e) {}
    this.invalidateCache();
    const updated = await this.getById(id);
    return (updated || { id, ...data }) as T;
  }

  async delete(id: string): Promise<void> {
    try {
      await adminDb.collection(this.collectionName).doc(id).delete();
    } catch (e) {}
    this.invalidateCache();
  }

  async deleteAll(): Promise<void> {
    try {
      const snap = await adminDb.collection(this.collectionName).get();
      const batch = adminDb.batch();
      snap.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      await batch.commit();
    } catch (e) {}
    this.invalidateCache();
  }

  async query(conditions: { field: string, operator: any, value: any }[]): Promise<T[]> {
    try {
      let q: any = adminDb.collection(this.collectionName);
      for (const cond of conditions) {
        q = q.where(cond.field, cond.operator, cond.value);
      }
      const snap = await q.get();
      const list: T[] = [];
      snap.forEach((doc: any) => list.push({ id: doc.id, ...doc.data() } as T));
      if (list.length > 0) return list;
    } catch (e) {}

    // Fallback filter on getAll
    const all = await this.getAll();
    return all.filter(item => {
      for (const cond of conditions) {
        const val = (item as any)[cond.field];
        if (cond.operator === '==' && val !== cond.value) return false;
        if (cond.operator === '!=' && val === cond.value) return false;
        if (cond.operator === 'in' && Array.isArray(cond.value) && !cond.value.includes(val)) return false;
      }
      return true;
    });
  }
}
