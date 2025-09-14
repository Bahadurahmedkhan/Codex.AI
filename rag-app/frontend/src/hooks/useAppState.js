import { useState, useEffect, useCallback } from 'react';
import { apiService, ERROR_TYPES } from '../services/api.js';

/**
 * Custom hook for managing application state and API interactions
 * Separates business logic from UI components for better maintainability
 */
export const useAppState = () => {
  // State management
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [appState, setAppState] = useState('idle'); // 'idle', 'processing', 'ready', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking'); // 'checking', 'connected', 'disconnected'

  // Health check function
  const checkConnection = useCallback(async () => {
    try {
      setConnectionStatus('checking');
      const health = await apiService.healthCheck();
      setConnectionStatus('connected');
      return { success: true, health };
    } catch (err) {
      setConnectionStatus('disconnected');
      return { success: false, error: err };
    }
  }, []);

  // File handling functions
  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setAppState('idle');
      setErrorMessage('');
      setChatHistory([]);
      return { success: true, file: selectedFile };
    }
    return { success: false, error: 'Invalid file type. Please select a PDF file.' };
  }, []);

  const handleProcessDocument = useCallback(async () => {
    if (!file) return { success: false, error: 'No file selected' };
    
    setAppState('processing');
    setErrorMessage('');
    setChatHistory([]);
    setIsLoading(true);

    try {
      const response = await apiService.uploadDocument(file);
      setAppState('ready');
      setChatHistory([{ sender: 'ai', text: `I've finished processing "${fileName}". Ask me anything!` }]);
      return { success: true, response };
    } catch (err) {
      console.error('Error processing document:', err);
      
      setAppState('error');
      setErrorMessage(err.message);
      
      return { 
        success: false, 
        error: err,
        errorType: err.type || ERROR_TYPES.UNKNOWN
      };
    } finally {
      setIsLoading(false);
    }
  }, [file, fileName]);

  // Chat handling functions
  const handleAskQuestion = useCallback(async (e) => {
    e.preventDefault();
    if (!question.trim() || appState !== 'ready') {
      return { success: false, error: 'Invalid question or app not ready' };
    }

    const userMessage = { sender: 'user', text: question };
    setChatHistory(prev => [...prev, userMessage, { sender: 'ai', text: '...' }]);
    setQuestion('');
    setIsLoading(true);

    try {
      const response = await apiService.sendMessage(question);
      const aiMessage = { sender: 'ai', text: response.response };
      setChatHistory(prev => [...prev.slice(0, -1), aiMessage]); // Replace "thinking..."
      return { success: true, response };
    } catch (err) {
      console.error('Error asking question:', err);
      
      let errorMsg = "Sorry, I ran into a problem. Please try again.";
      
      // Show appropriate error message based on error type
      switch (err.type) {
        case ERROR_TYPES.NETWORK:
          errorMsg = "Cannot connect to server. Please check your connection.";
          break;
        case ERROR_TYPES.VALIDATION:
          errorMsg = `Invalid request: ${err.message}`;
          break;
        case ERROR_TYPES.SERVER:
          errorMsg = `Server error: ${err.message}`;
          break;
        case ERROR_TYPES.TIMEOUT:
          errorMsg = "Request timed out. The server might be busy, please try again.";
          break;
        default:
          errorMsg = `Error: ${err.message}`;
      }
      
      const errorMessage = { sender: 'ai', text: errorMsg };
      setChatHistory(prev => [...prev.slice(0, -1), errorMessage]);
      
      return { 
        success: false, 
        error: err,
        errorType: err.type || ERROR_TYPES.UNKNOWN
      };
    } finally {
      setIsLoading(false);
    }
  }, [question, appState]);

  // Clear documents function
  const clearDocuments = useCallback(async () => {
    try {
      await apiService.clearDocuments();
      setFile(null);
      setFileName('');
      setAppState('idle');
      setErrorMessage('');
      setChatHistory([]);
      setQuestion('');
      return { success: true };
    } catch (err) {
      console.error('Error clearing documents:', err);
      return { success: false, error: err };
    }
  }, []);

  // Initialize connection check on mount
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return {
    // State
    file,
    fileName,
    appState,
    errorMessage,
    question,
    chatHistory,
    isLoading,
    connectionStatus,
    
    // Setters
    setQuestion,
    
    // Actions
    checkConnection,
    handleFileChange,
    handleProcessDocument,
    handleAskQuestion,
    clearDocuments
  };
};
