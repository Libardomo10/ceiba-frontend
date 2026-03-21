import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TransactionService } from '../../../core/services/transaction/transaction.service';
import { FieldsetModule } from 'primeng/fieldset';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { Card } from '../../../shared/component/card/card';

@Component({
  selector: 'app-transaction-history',
  imports: [
    CommonModule,
    TableModule,
    FieldsetModule,
    ButtonModule,
    ToolbarModule,
    CurrencyPipe,
    DatePipe,
    Card
  ],
  templateUrl: './transaction-history.html',
  styleUrl: './transaction-history.css',
})
export class TransactionHistory implements OnInit {

  transactions: any[] = [];
  loading = true;

  constructor(private transactionService: TransactionService,
    private router: Router) { }

  ngOnInit() {
    this.transactionService.getTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  viewFunds(): void {
    this.router.navigate(['/funds']);
  }
}
