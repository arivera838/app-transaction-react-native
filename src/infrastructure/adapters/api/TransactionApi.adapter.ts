import { Transaction } from '@domain/entities';
import type { TransactionRepositoryPort, CreateTransactionParams } from '@domain/ports';
import { ApiClient } from './ApiClient';

export class TransactionApiAdapter implements TransactionRepositoryPort {
  constructor(private readonly apiClient: ApiClient) {}

  async createTransaction(params: CreateTransactionParams): Promise<Transaction> {
    const response = await this.apiClient.post<Transaction>('/transactions', {
      accountId: params.accountId,
      type: params.type,
      amount: params.amount,
      currency: params.currency,
      description: params.description,
      items: params.items,
      paymentMethod: {
        type: params.paymentMethod.type,
        token: params.paymentMethod.token,
        customerEmail: params.paymentMethod.customerEmail,
        acceptanceToken: params.paymentMethod.acceptanceToken,
      },
    });

    return response.data;
  }
}
