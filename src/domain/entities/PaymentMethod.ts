export interface PaymentMethod {
  type: string;
  token: string;
  customerEmail: string;
  acceptanceToken: string;
}

export interface CardData {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  cardType: 'CREDIT' | 'DEBIT';
}

export interface CustomerInfo {
  email: string;
  phone?: string;
  documentType?: string;
  documentNumber?: string;
  address?: string;
}