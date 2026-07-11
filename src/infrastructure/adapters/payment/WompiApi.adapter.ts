import { CardData } from '@domain/entities';
import type { PaymentGatewayPort, AcceptanceData, TokenizeCardResponse } from '@domain/ports';
import { ENV } from '@infrastructure/config/env';

interface WompiMerchantResponse {
  data: {
    presigned_acceptance: {
      acceptance_token: string;
      permalink: string;
      type: string;
    };
  };
}

interface WompiTokenResponse {
  status: string;
  data: {
    id: string;
    status: string;
  };
}

/**
 * Wompi Payment Gateway adapter.
 * Uses the PUBLIC key for frontend-safe operations:
 * - Getting acceptance tokens
 * - Tokenizing card data
 *
 * The PRIVATE key is NEVER used in the frontend.
 * All payment processing happens server-side via the transaction-api.
 */
export class WompiApiAdapter implements PaymentGatewayPort {
  private readonly apiUrl: string;
  private readonly publicKey: string;

  constructor() {
    this.apiUrl = ENV.WOMPI_API_URL;
    this.publicKey = ENV.WOMPI_PUBLIC_KEY;
  }

  async getAcceptanceToken(): Promise<AcceptanceData> {
    const response = await fetch(`${this.apiUrl}/merchants/${this.publicKey}`);

    if (!response.ok) {
      throw new Error('Failed to get acceptance token from Wompi');
    }

    const data: WompiMerchantResponse = await response.json();
    const acceptance = data.data.presigned_acceptance;

    return {
      acceptanceToken: acceptance.acceptance_token,
      permalink: acceptance.permalink,
      type: acceptance.type,
    };
  }

  async tokenizeCard(cardData: CardData): Promise<TokenizeCardResponse> {
    const response = await fetch(`${this.apiUrl}/tokens/cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.publicKey}`,
      },
      body: JSON.stringify({
        number: cardData.number.replace(/\s/g, ''),
        cvc: cardData.cvc,
        exp_month: cardData.expMonth,
        exp_year: cardData.expYear,
        card_holder: cardData.cardHolder,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMsg = errorData?.error?.messages?.join(', ') || 'Card tokenization failed';
      throw new Error(errorMsg);
    }

    const data: WompiTokenResponse = await response.json();

    return {
      id: data.data.id,
      status: data.data.status,
    };
  }
}
