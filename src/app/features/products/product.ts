export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  /** false: hidden from the shop */
  active: boolean;
  categoryId: number;
  categoryName: string;
}
 
export interface Category {
  id: number;
  name: string;
  /** Only the products that people can see in the shop */
  productCount: number;
}
