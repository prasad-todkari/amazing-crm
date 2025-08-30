import axios from 'axios';
import AxiosMultiHeaders from './AxiosMultiHeaders'

const AxiosMultiInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3030',
  
});

AxiosMultiInstance.interceptors.request.use((config) => {
    config.headers = { 
      ...config.headers,
      ...AxiosMultiHeaders()
   };  
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default AxiosMultiInstance;