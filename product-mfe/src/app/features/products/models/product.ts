export interface IProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  rating: number;
}

export interface ProductResponse {
  products: IProduct[];
  total: number;
  skip: number;
  limit: number;
}

export interface ICategory {
  slug: string;
  name: string;
  url: string;
}
