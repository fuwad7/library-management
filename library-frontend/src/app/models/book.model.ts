export interface Book {
  id?: number;
  isbn: string;
  title: string;
  publisher?: string;
  publishedYear?: number;
  totalCopies?: number;
  authorId: number;
  authorName?: string;
  categoryId: number;
  categoryName?: string;
}
