import { Product } from '@domain/entities';

export interface GetProductsParams {
  name?: string;
  lastEvaluatedKey?: string;
  limit?: number;
}

export interface PaginatedProducts {
  items: Product[];
  lastEvaluatedKey?: string;
}

export interface ProductRepositoryPort {
  getProducts(params?: GetProductsParams): Promise<PaginatedProducts>;
}
