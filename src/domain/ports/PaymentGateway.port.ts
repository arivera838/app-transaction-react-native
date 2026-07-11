import { CardData } from '@domain/entities';

export interface AcceptanceData {
  acceptanceToken: string;
  permalink: string;
  type: string;
}

export interface TokenizeCardResponse {
  id: string;
  status: string;
}

export interface PaymentGatewayPort {
  getAcceptanceToken(): Promise<AcceptanceData>;
  tokenizeCard(cardData: CardData): Promise<TokenizeCardResponse>;
}
