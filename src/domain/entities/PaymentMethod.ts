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
}
