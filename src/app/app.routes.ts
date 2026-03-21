import { Routes } from '@angular/router';
import { FundList } from './features/funds/pages/fund-list/fund-list';
import { TransactionHistory } from './features/transaction/transaction-history/transaction-history';

export const routes: Routes = [
    { path: '', redirectTo: 'funds', pathMatch: 'full' },
    { path: 'transactions', component: TransactionHistory },
    { path: 'funds', component: FundList }
];
