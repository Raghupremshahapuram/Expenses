import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Expense } from '../models/expense';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private colName = 'expenses';

  constructor(private firestore: Firestore) {}

  
  async addExpense(expense: Expense): Promise<string> {
    try {
      const id = this.generateId();
      const ref = doc(this.collectionRef(), id);
      const payload = { ...expense, createdAt: new Date() };
      await setDoc(ref, payload);
      console.log('[ExpenseService] addExpense success id=', id);
      return id;
    } catch (err) {
      console.error('[ExpenseService] addExpense FAILED', err);
      throw err;
    }
  }


  getExpenses(): Observable<Expense[]> {
    const q = query(this.collectionRef(), orderBy('createdAt' as any, 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Expense[]>;
  }

  updateExpense(id: string, data: Partial<Expense>): Promise<void> {
    const ref = doc(this.collectionRef(), id);
    return updateDoc(ref, { ...(data as any), updatedAt: new Date() });
  }

  deleteExpense(id: string): Promise<void> {
    const ref = doc(this.collectionRef(), id);
    return deleteDoc(ref);
  }

  private collectionRef() {
    return collection(this.firestore, this.colName);
  }

  private generateId(): string {
    
    return `id_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
  }
}
