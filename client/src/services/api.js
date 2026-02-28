import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Or use VITE_API_URL env variable
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
    (config) => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            const parsedUserInfo = JSON.parse(userInfo);
            if (parsedUserInfo.token) {
                config.headers.Authorization = `Bearer ${parsedUserInfo.token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
