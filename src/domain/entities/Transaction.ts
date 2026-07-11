import { TransactionStatus, TransactionType } from '@domain/enums';

export interface TransactionItem {
  productId: string;
  quantity: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description: string;
  status: TransactionStatus;
  items: TransactionItem[];
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
}
