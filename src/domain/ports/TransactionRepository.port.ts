import { Transaction, TransactionItem, PaymentMethod } from '@domain/entities';
import { TransactionType } from '@domain/enums';

export interface CreateTransactionParams {
  accountId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description?: string;
  items: TransactionItem[];
  paymentMethod: PaymentMethod;
}

export interface TransactionRepositoryPort {
  createTransaction(params: CreateTransactionParams): Promise<Transaction>;
}
