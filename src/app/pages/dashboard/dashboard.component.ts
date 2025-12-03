import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { AddExpenseModalComponent } from '../add-expense-modal/add-expense-modal.component';
import { ExpenseService } from '../../services/expense.service';
import { Expense } from '../../models/expense';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AddExpenseModalComponent]
})
export class DashboardComponent implements OnInit, OnDestroy {
  expenses: Expense[] = [];
  total = 0;
  selectedExpense?: Expense | null = null;
  private sub?: Subscription;

  constructor(private expenseService: ExpenseService, private router: Router) {}

  ngOnInit(): void {
    this.sub = this.expenseService.getExpenses().subscribe((list: Expense[]) => {
      this.expenses = list || [];
      this.calculateTotal();
      
      console.log('loaded expenses', this.expenses);
    }, (err: any) => {
      console.error('Error loading expenses', err);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  
  openAdd(): void {
    this.selectedExpense = null; 
    this.showBootstrapModal();
  }

  
  editExpense(e: Expense): void {
    this.selectedExpense = e;
    this.showBootstrapModal();
  }

 
  private showBootstrapModal(): void {
    const modalEl = document.getElementById('expenseModal');
    if (!modalEl) return;

    try {
     
      const modal = new (window as any).bootstrap.Modal(modalEl);
      modal.show();
    } catch (e) {
    
      modalEl.classList.add('show');
      modalEl.style.display = 'block';
      modalEl.setAttribute('aria-hidden', 'false');
    }
  }

  
  async deleteExpense(id: string): Promise<void> {
    const ok = confirm('Delete this expense?');
    if (!ok) return;
    try {
      await this.expenseService.deleteExpense(id);
     
    } catch (err: any) {
      console.error('Delete failed', err);
      alert(err?.message ?? 'Delete failed');
    }
  }

 
  onSaved(): void {
  
    this.selectedExpense = null;
    
    this.calculateTotal();
  }

  calculateTotal(): void {
    this.total = this.expenses.reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0);
  }

  
  logout(): void {
    console.log('logout clicked');
    this.router.navigate(['/login']);
  }
}
