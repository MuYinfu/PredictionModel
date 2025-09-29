// src/types.d.ts
import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    showLoading?: boolean;
    ignoreAuth?: boolean;
  }
  
  export interface InternalAxiosRequestConfig {
    showLoading?: boolean;
    ignoreAuth?: boolean;
  }
}
