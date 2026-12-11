export interface ResponseContract<T> {
  data: T | null;
  error: boolean;
  msg?: string;
  metadata?: {
    requestId: string;
  }
}
