import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
    baseURL: 'http://localhost:8000',
    timeout: 30000, // 30 seconds
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for logging
api.interceptors.request.use(
    (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error('API Response Error:', error);
        
        // Transform error into a consistent format
        const transformedError = {
            message: 'An unexpected error occurred',
            type: 'unknown',
            status: null,
            details: null
        };

        if (error.response) {
            // Server responded with error status
            transformedError.status = error.response.status;
            transformedError.details = error.response.data;
            
            switch (error.response.status) {
                case 400:
                    transformedError.type = 'validation';
                    transformedError.message = error.response.data?.detail || 'Invalid request';
                    break;
                case 401:
                    transformedError.type = 'authentication';
                    transformedError.message = 'Authentication required';
                    break;
                case 403:
                    transformedError.type = 'authorization';
                    transformedError.message = 'Access denied';
                    break;
                case 404:
                    transformedError.type = 'not_found';
                    transformedError.message = 'Resource not found';
                    break;
                case 413:
                    transformedError.type = 'validation';
                    transformedError.message = 'File too large';
                    break;
                case 422:
                    transformedError.type = 'validation';
                    transformedError.message = 'Invalid data provided';
                    break;
                case 500:
                    transformedError.type = 'server';
                    transformedError.message = error.response.data?.detail || 'Internal server error';
                    break;
                case 502:
                case 503:
                case 504:
                    transformedError.type = 'server';
                    transformedError.message = 'Server temporarily unavailable';
                    break;
                default:
                    transformedError.type = 'server';
                    transformedError.message = error.response.data?.detail || `Server error (${error.response.status})`;
            }
        } else if (error.request) {
            // Request was made but no response received
            transformedError.type = 'network';
            transformedError.message = 'Cannot connect to server. Please check your connection.';
        } else if (error.code === 'ECONNABORTED') {
            // Request timeout
            transformedError.type = 'timeout';
            transformedError.message = 'Request timed out. Please try again.';
        } else {
            // Something else happened
            transformedError.message = error.message || 'An unexpected error occurred';
        }

        return Promise.reject(transformedError);
    }
);

// API service methods
export const apiService = {
    // Health check
    async healthCheck() {
        const response = await api.get('/health');
        return response.data;
    },

    // Upload document
    async uploadDocument(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await api.post('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            timeout: 60000, // 60 seconds for file upload
        });
        
        return response.data;
    },

    // Send chat message
    async sendMessage(message, sessionId = null) {
        const response = await api.post('/chat', {
            message,
            session_id: sessionId
        });
        
        return response.data;
    },

    // List documents
    async listDocuments() {
        const response = await api.get('/documents');
        return response.data;
    },

    // Clear documents
    async clearDocuments() {
        const response = await api.delete('/documents');
        return response.data;
    }
};

// Error types for easier handling
export const ERROR_TYPES = {
    NETWORK: 'network',
    VALIDATION: 'validation',
    SERVER: 'server',
    TIMEOUT: 'timeout',
    AUTHENTICATION: 'authentication',
    AUTHORIZATION: 'authorization',
    NOT_FOUND: 'not_found',
    UNKNOWN: 'unknown'
};

export default api;
