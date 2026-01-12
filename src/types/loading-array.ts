export interface LoadingArray<type> {
  isLoading?: boolean;
  data?: type[];
  dataLen?: number;
  error?: string;
}