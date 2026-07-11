import { Product } from '@domain/entities';
import type { ProductRepositoryPort, GetProductsParams, PaginatedProducts } from '@domain/ports';
import { ApiClient } from './ApiClient';

interface ProductResponseDto {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  createdAt: string;
}

interface PaginatedProductsResponse {
  items: ProductResponseDto[];
  lastEvaluatedKey?: string;
}

export class ProductApiAdapter implements ProductRepositoryPort {
  constructor(private readonly apiClient: ApiClient) {}

  async getProducts(params?: GetProductsParams): Promise<PaginatedProducts> {
    const response = await this.apiClient.get<PaginatedProductsResponse>('/products', {
      params: {
        name: params?.name,
        lastEvaluatedKey: params?.lastEvaluatedKey,
        limit: params?.limit ?? 10,
      },
    });

    return {
      items: response.data.items.map(this.mapToEntity),
      lastEvaluatedKey: response.data.lastEvaluatedKey,
    };
  }

  private mapToEntity(dto: ProductResponseDto): Product {
    return {
      id: dto.id,
      name: dto.name,
      price: dto.price,
      stock: dto.stock,
      category: dto.category,
      image: dto.image,
      createdAt: dto.createdAt,
    };
  }
}
