import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { Expense } from '../../models/expense';

@Component({
  selector: 'app-add-expense-modal',
  templateUrl: './add-expense-modal.component.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class AddExpenseModalComponent implements OnInit, OnChanges {
  @Input() expense?: Expense | null;
  @Output() saved = new EventEmitter<void>();

  form!: FormGroup;
  saving = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['expense'] && this.form) {
      this.patchFormFromExpense();
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      category: [''],
      date: [new Date().toISOString().slice(0, 10), Validators.required]
    });

    if (this.expense) this.patchFormFromExpense();
  }

  private patchFormFromExpense(): void {
    if (!this.expense) return;
    this.form.patchValue({
      title: this.expense.title ?? '',
      amount: this.expense.amount ?? null,
      category: this.expense.category ?? '',
      date: this.expense.date ?? new Date().toISOString().slice(0, 10)
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMsg = '';
    const v = this.form.value;
    const payload: Expense = {
      title: v.title,
      amount: Number(v.amount),
      category: v.category,
      date: v.date,
      createdAt: this.expense?.createdAt ?? new Date()
    };

    try {
      if (this.expense?.id) {
        await this.expenseService.updateExpense(this.expense.id, payload);
      } else {
        await this.expenseService.addExpense(payload);
      }

      this.saved.emit();
      this.closeModal();
      this.form.reset({ date: new Date().toISOString().slice(0, 10) });
    } catch (err: any) {
      console.error('Save failed', err);
      this.errorMsg = err?.message ?? 'Save failed';
    } finally {
      this.saving = false;
    }
  }

  private closeModal(): void {
    try {
      const closeBtn = document.querySelector('#expenseModal .btn-close') as HTMLElement | null;
      if (closeBtn) {
        closeBtn.click();
        return;
      }
      const modalEl = document.getElementById('expenseModal');
      if (modalEl) {
        modalEl.classList.remove('show');
        modalEl.setAttribute('aria-hidden', 'true');
        modalEl.style.display = 'none';
      }
    } catch (e) {
      console.warn('Modal close fallback failed', e);
    }
  }
}
