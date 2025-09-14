import React from 'react';
import PropTypes from 'prop-types';

// Component Imports
import { Icons } from '../ui/Icons.jsx';
import FileUpload from '../FileUpload.jsx';
import WelcomeScreen from '../WelcomeScreen.jsx';
import ThemeToggle from '../ThemeToggle.jsx';
import ChatWindow from '../ChatWindow.jsx';
import ChatInput from '../ChatInput.jsx';
import CodexLogo from '../CodexLogo.jsx';
import LoadingSpinner from '../LoadingSpinner.jsx';
import { ToastContainer, useToast } from '../Toast.jsx';

// Custom Hooks
import { useAppState } from '../../hooks/useAppState.js';
import { useNotifications } from '../../hooks/useNotifications.js';

/**
 * Connection status component for displaying server connection state
 */
const ConnectionStatus = ({ status, onRetry }) => (
  <div className="mb-4">
    {status === 'checking' && (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoadingSpinner size="sm" />
        <span>Checking connection...</span>
      </div>
    )}
    {status === 'connected' && (
      <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
        <Icons.checkCircle className="w-4 h-4" />
        <span>Connected</span>
      </div>
    )}
    {status === 'disconnected' && (
      <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
        <Icons.xCircle className="w-4 h-4" />
        <span>Disconnected</span>
        <button 
          onClick={onRetry}
          className="ml-auto text-xs underline hover:no-underline"
        >
          Retry
        </button>
      </div>
    )}
  </div>
);

ConnectionStatus.propTypes = {
  status: PropTypes.oneOf(['checking', 'connected', 'disconnected']).isRequired,
  onRetry: PropTypes.func.isRequired
};

/**
 * Main layout component for the RAG application
 * Uses custom hooks to separate business logic from UI concerns
 */
const Layout = () => {
    // Custom hooks for state management and notifications
    const appState = useAppState();
    const { toasts, removeToast, success, error, warning, info } = useToast();
    const notifications = useNotifications({ success, error, warning, info });

    // Enhanced event handlers with notification integration
    const handleFileChange = async (e) => {
        const result = appState.handleFileChange(e);
        if (!result.success) {
            error(result.error);
        }
    };

    const handleProcessDocument = async () => {
        const result = await appState.handleProcessDocument();
        if (result.success) {
            notifications.handleFileUploadSuccess(appState.fileName);
        } else {
            notifications.handleFileUploadError(result.error);
        }
    };

    const handleAskQuestion = async (e) => {
        const result = await appState.handleAskQuestion(e);
        if (!result.success) {
            notifications.handleChatError(result.error);
        }
    };

    const handleCheckConnection = async () => {
        const result = await appState.checkConnection();
        notifications.handleConnectionStatus(
            result.success ? 'connected' : 'disconnected',
            result.health
        );
    };

    return (
        <>
            <div className="flex h-screen bg-background text-foreground font-sans">
                <aside className="w-[300px] bg-card p-6 flex-col flex-shrink-0 hidden sm:flex border-r border-border">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                            <CodexLogo size="default" />
                            <h1 className="text-2xl font-bold text-foreground">Codex.AI</h1>
                        </div>
                        <ThemeToggle />
                    </div>
                    
                    {/* Connection Status */}
                    <ConnectionStatus 
                        status={appState.connectionStatus}
                        onRetry={handleCheckConnection}
                    />
                    
                    <div className="flex-grow">
                        <FileUpload
                            appState={appState.appState}
                            fileName={appState.fileName}
                            errorMessage={appState.errorMessage}
                            onFileChange={handleFileChange}
                            onProcessDocument={handleProcessDocument}
                            isLoading={appState.isLoading}
                        />
                    </div>
                    <footer className="text-xs text-muted-foreground text-center">
                        <p>&copy; 2025 Codex.AI RAG Assistant</p>
                    </footer>
                </aside>

                <main className="flex-grow flex flex-col bg-background">
                    <div className="flex-grow p-2 md:p-6 flex flex-col overflow-hidden">
                        {appState.appState !== 'ready' ? (
                            <WelcomeScreen onFileChange={handleFileChange} />
                        ) : (
                            <ChatWindow history={appState.chatHistory} />
                        )}
                    </div>
                    <div className="p-4 bg-background border-t border-border">
                        <ChatInput
                            value={appState.question}
                            onChange={(e) => appState.setQuestion(e.target.value)}
                            onSubmit={handleAskQuestion}
                            isDisabled={appState.appState !== 'ready' || appState.isLoading}
                        />
                    </div>
                </main>
            </div>
            
            {/* Toast Notifications */}
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </>
    );
};

// Memoize the Layout component for better performance
export default React.memo(Layout);
