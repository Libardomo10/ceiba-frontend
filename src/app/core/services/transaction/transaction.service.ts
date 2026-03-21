import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Fund } from '../../models/fund.model';
import { Transaction } from '../../models/transaction.model';
import { environment } from '../../../../environments/environment';
import { UserService } from '../user/user.service';
import { switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private api = `${environment.API_URL}/transactions`;

  constructor(
    private http: HttpClient,
    private userService: UserService
  ) { }

  subscribeToFund(fund: Fund, notification: 'EMAIL' | 'SMS', amount: number) {
    const user = this.userService.getCurrentUser();

    if (user.balance < amount) {
      throw new Error('Saldo insuficiente para suscribirse');
    }

    const transaction: Transaction = {
      fundId: fund.id,
      fundName: fund.name,
      type: 'SUBSCRIPTION',
      amount: amount,
      date: new Date(),
      notificationMethod: notification
    };

    const newBalance = user.balance - amount;

    return this.http.post(this.api, transaction).pipe(
      switchMap(() =>
        this.userService.updateBalance(newBalance)
      )
    );
  }

  cancelFund(fund: Fund) {

    const user = this.userService.getCurrentUser();

    return this.getTransactionsByFund(fund.id).pipe(
      switchMap(transactions => {

        const totalSubscribed = transactions
          .filter(t => t.type === 'SUBSCRIPTION')
          .reduce((sum, t) => sum + t.amount, 0);

        const totalCanceled = transactions
          .filter(t => t.type === 'CANCEL')
          .reduce((sum, t) => sum + t.amount, 0);

        const lastSubscription = transactions
          .filter(t => t.type === 'SUBSCRIPTION')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

        if (!lastSubscription) {
          throw new Error('No tienes suscripción previa');
        }

        const available = totalSubscribed - totalCanceled;

        if (available <= 0) {
          throw new Error('No tienes saldo en este fondo');
        }

        // DEVOLVER TODO lo invertido disponible
        const amountToReturn = available;

        const transaction: Transaction = {
          fundId: fund.id,
          fundName: fund.name,
          type: 'CANCEL',
          amount: amountToReturn,
          date: new Date(),
          notificationMethod: lastSubscription.notificationMethod
        };

        const newBalance = user.balance + amountToReturn;

        return this.http.post(this.api, transaction).pipe(
          switchMap(() =>
            this.userService.updateBalance(newBalance)
          )
        );
      })
    );
  }

  getTransactionsByFund(fundId: number) {
    return this.http.get<Transaction[]>(
      `${this.api}?fundId=${fundId}`
    );
  }

  getTransactions() {
    return this.http.get<Transaction[]>(this.api);
  }
}
