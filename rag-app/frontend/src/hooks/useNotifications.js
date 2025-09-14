import { useCallback } from 'react';
import { ERROR_TYPES } from '../services/api.js';

/**
 * Custom hook for managing toast notifications
 * Provides consistent error handling and user feedback
 */
export const useNotifications = (toastFunctions) => {
  const { success, error, warning, info } = toastFunctions;

  // Handle file upload errors
  const handleFileUploadError = useCallback((err) => {
    switch (err.type) {
      case ERROR_TYPES.NETWORK:
        error('Cannot connect to server. Please check your connection and try again.');
        break;
      case ERROR_TYPES.VALIDATION:
        error(`Invalid file: ${err.message}`);
        break;
      case ERROR_TYPES.SERVER:
        error(`Server error: ${err.message}`);
        break;
      case ERROR_TYPES.TIMEOUT:
        error('Request timed out. The file might be too large or the server is slow.');
        break;
      default:
        error(`Error processing document: ${err.message}`);
    }
  }, [error]);

  // Handle chat errors
  const handleChatError = useCallback((err) => {
    error('Failed to get response from AI. Please try again.');
  }, [error]);

  // Handle connection status
  const handleConnectionStatus = useCallback((status, health) => {
    switch (status) {
      case 'connected':
        if (health?.status === 'healthy') {
          info('Connected to server successfully');
        } else {
          warning('Server is running but some services may be unavailable');
        }
        break;
      case 'disconnected':
        error('Cannot connect to server. Please make sure the backend is running.');
        break;
      default:
        // 'checking' status - no notification needed
        break;
    }
  }, [info, warning, error]);

  // Handle successful operations
  const handleFileUploadSuccess = useCallback((fileName) => {
    success(`Document "${fileName}" processed successfully!`);
  }, [success]);

  const handleDocumentClear = useCallback(() => {
    success('Documents cleared successfully');
  }, [success]);

  return {
    handleFileUploadError,
    handleChatError,
    handleConnectionStatus,
    handleFileUploadSuccess,
    handleDocumentClear
  };
};
