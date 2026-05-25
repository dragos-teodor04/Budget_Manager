export type TransactionType = 'INCOME' | 'EXPENSE';

export type TransactionCategory =
  | 'FOOD'
  | 'TRANSPORT'
  | 'HOUSING'
  | 'SHOPPING'
  | 'UTILITIES'
  | 'ENTERTAINMENT'
  | 'HEALTH'
  | 'EDUCATION'
  | 'SALARY'
  | 'OTHER';

export interface TransactionResponse {
  id: number;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description?: string;
  transactionDate: string;
  createdAt: string;
}

export interface TransactionRequest {
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description?: string;
  transactionDate: string;
}
