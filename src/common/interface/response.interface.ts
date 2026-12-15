export interface IResponse<T> {
  data?: T | any;
  status?: number;
  message?: string;
}
