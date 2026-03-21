import { Component, inject, OnInit } from '@angular/core';
import { Fund } from '../../../../core/models/fund.model';
import { FundService } from '../../../../core/services/fund/fund.service';
import { Router } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TransactionService } from '../../../../core/services/transaction/transaction.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user/user.service';
import { FieldsetModule } from 'primeng/fieldset';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { RippleModule } from 'primeng/ripple';
import { Card } from '../../../../shared/component/card/card';

@Component({
  selector: 'app-fund-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    TableModule,
    ButtonModule,
    InputNumberModule,
    FieldsetModule,
    ToolbarModule,
    ToastModule,
    RippleModule,
    SelectModule,
    CurrencyPipe,
    Card
  ],
  providers: [MessageService],
  templateUrl: './fund-list.html',
  styleUrl: './fund-list.css',
})
export class FundList implements OnInit {

  private messageService = inject(MessageService);
  funds: Fund[] = [];
  loading = true;
  error = '';

  selectedFund: Fund | null = null;
  displayModal = false;

  notificationOptions = [
    { label: 'Email', value: 'EMAIL' },
    { label: 'SMS', value: 'SMS' }
  ];

  form: any;

  constructor(
    private fundsService: FundService,
    private transactionService: TransactionService,
    private userService: UserService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.form = this.fb.group({
      amount: [0, [Validators.required, Validators.min(1), Validators.max(500000)]],
      notification: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadFunds();
    this.fundsService.getFunds().subscribe(data => {
      this.funds = data;
    });

  }

  viewTransactionHistory(): void {
    this.router.navigate(['/transactions']);
  }

  loadFunds() {
    this.fundsService.getFunds().subscribe({
      next: (data) => {
        this.funds = data;
        this.loading = false;
      },
      error: () => {
        this.showMessage('error', 'Error', 'No se pudieron cargar los fondos disponibles');
        this.loading = false;
      }
    });
  }

  openModal(fund: Fund) {
    this.selectedFund = fund;
    this.displayModal = true;

    this.form.patchValue({
      amount: fund.minAmount,
      notification: 'EMAIL'
    });
  }

  subscribeToFund() {
    if (!this.selectedFund) return;

    const { amount, notification } = this.form.value;
    const user = this.userService.getCurrentUser();

    if (!amount || amount <= 0) {
      this.showMessage('warn', 'Monto inválido', 'Ingresa un monto válido');
      return;
    }

    if (amount < this.selectedFund.minAmount) {
      this.showMessage(
        'warn',
        'Monto insuficiente',
        `El mínimo es ${this.selectedFund.minAmount}`
      );
      return;
    }

    if (amount > 500000) {
      this.showMessage(
        'warn',
        'Monto excedido',
        'Máximo permitido es $500.000'
      );
      return;
    }

    if (amount > user.balance) {
      this.showMessage(
        'error',
        'Saldo insuficiente',
        `Saldo disponible: ${user.balance}`
      );
      return;
    }

    this.transactionService
      .subscribeToFund(this.selectedFund, notification!, amount)
      .subscribe(() => {
        this.showMessage(
          'success',
          'Suscripción exitosa',
          `Invertiste ${amount}`
        );
        this.displayModal = false;
      });
  }

  cancel(fund: Fund) {
    this.transactionService.cancelFund(fund)
      .subscribe({
        next: () => {
          this.showMessage('success', 'Cancelación exitosa', `Has cancelado tu participación en ${fund.name}`);
        },
        error: () => {
          this.showMessage('error', 'Error', 'No tiene suscripción activa.');
        }
      });
  }

  showMessage(severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) {
    this.messageService.add({ severity: severity, summary: summary, detail: detail });
  }
}
