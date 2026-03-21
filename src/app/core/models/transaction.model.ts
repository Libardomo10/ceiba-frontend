export interface Transaction {
    id?: number;
    fundId: number;
    fundName: string;
    type: 'SUBSCRIPTION' | 'CANCEL';
    amount: number;
    date: Date;
    notificationMethod: 'EMAIL' | 'SMS';
}