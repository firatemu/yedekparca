import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 saniye timeout
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        if (typeof window !== 'undefined') {
          const refreshToken = localStorage.getItem('refreshToken');
          
          // If no refresh token, redirect to login immediately
          if (!refreshToken) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            
            // Only redirect if we're not already on the login page
            if (window.location.pathname !== '/login') {
              window.location.href = '/login';
              // Return a resolved promise to prevent error from bubbling up
              return Promise.resolve({ data: null });
            }
            
            return Promise.reject(error);
          }

          const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api';
          
          // Use raw axios for refresh to avoid infinite loop
          try {
            const response = await axios.post(
              `${baseURL}/auth/refresh`,
              {},
              {
                headers: {
                  Authorization: `Bearer ${refreshToken}`,
                },
              }
            );

            const { accessToken } = response.data;
            localStorage.setItem('accessToken', accessToken);

            // Update the original request with new token
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            
            // Retry the original request
            return axiosInstance(originalRequest);
          } catch (refreshError: any) {
            // Refresh token request failed
            // This could be 401 (invalid refresh token) or 500 (server error)
            throw refreshError;
          }
        }
      } catch (refreshError: any) {
        // Refresh token is invalid, expired, or server error occurred
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          
          // Only redirect if we're not already on the login page
          if (window.location.pathname !== '/login') {
            // Redirect to login without showing error to user
            window.location.href = '/login';
            // Return a resolved promise to prevent error from bubbling up
            return Promise.resolve({ data: null });
          }
        }
        
        // If we're on login page, reject with the original error
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;

