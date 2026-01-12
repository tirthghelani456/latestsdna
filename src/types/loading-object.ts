export interface LoadingObject<type> {
  isLoading?: boolean;
  data?: type;
  error?: string;
}
