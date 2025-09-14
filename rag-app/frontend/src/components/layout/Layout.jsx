import React, { useState } from 'react';
import axios from 'axios';

// Component Imports
import { Icons } from '../ui/Icons.jsx';
import FileUpload from '../FileUpload.jsx';
import WelcomeScreen from '../WelcomeScreen.jsx';
import ThemeToggle from '../ThemeToggle.jsx';
import ChatWindow from '../ChatWindow.jsx';
import ChatInput from '../ChatInput.jsx';
import CodexLogo from '../CodexLogo.jsx';

const Layout = () => {
    // --- State Management ---
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [appState, setAppState] = useState('idle'); // 'idle', 'processing', 'ready', 'error'
    const [errorMessage, setErrorMessage] = useState('');
    const [question, setQuestion] = useState('');
    const [chatHistory, setChatHistory] = useState([]);

    // --- API & Event Handlers ---
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === "application/pdf") {
            setFile(selectedFile);
            setFileName(selectedFile.name);
            setAppState('idle');
            setErrorMessage('');
            setChatHistory([]);
        }
    };

    const handleProcessDocument = async () => {
        if (!file) return;
        setAppState('processing');
        setErrorMessage('');
        setChatHistory([]);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:8000/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 30000, // 30 second timeout
            });
            setAppState('ready');
            setChatHistory([{ sender: 'ai', text: `I've finished processing "${fileName}". Ask me anything!` }]);
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error('Error processing document:', error);
            
            let errorMsg = 'An error occurred while processing the document.';
            
            if (error.response) {
                // Server responded with error status
                if (error.response.status === 500) {
                    errorMsg = 'Server error: ' + (error.response.data?.detail || 'Internal server error');
                } else if (error.response.status === 400) {
                    errorMsg = 'Invalid file: ' + (error.response.data?.detail || 'Only PDF files are supported');
                } else {
                    errorMsg = `Server error (${error.response.status}): ${error.response.data?.detail || 'Unknown error'}`;
                }
            } else if (error.request) {
                // Request was made but no response received
                errorMsg = 'Cannot connect to server. Please make sure the backend is running on http://localhost:8000';
            } else if (error.code === 'ECONNABORTED') {
                errorMsg = 'Request timed out. The file might be too large or the server is slow.';
            } else {
                errorMsg = 'Network error: ' + error.message;
            }
            
            setErrorMessage(errorMsg);
            setAppState('error');
        }
    };

    const handleAskQuestion = async (e) => {
        e.preventDefault();
        if (!question.trim() || appState !== 'ready') return;

        const userMessage = { sender: 'user', text: question };
        setChatHistory(prev => [...prev, userMessage, { sender: 'ai', text: '...' }]);
        setQuestion('');

        try {
            const response = await axios.post('http://localhost:8000/chat', { message: question }, {
                timeout: 30000, // 30 second timeout
            });
            const aiMessage = { sender: 'ai', text: response.data.response };
            setChatHistory(prev => [...prev.slice(0, -1), aiMessage]); // Replace "thinking..."
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error('Error asking question:', error);
            
            let errorMsg = "Sorry, I ran into a problem. Please try again.";
            
            if (error.response) {
                // Server responded with error status
                if (error.response.data?.detail) {
                    errorMsg = `Error: ${error.response.data.detail}`;
                } else if (error.response.status === 500) {
                    errorMsg = "Server error occurred. Please check if the backend is properly configured.";
                } else if (error.response.status === 400) {
                    errorMsg = "Invalid request. Please make sure you have uploaded a document first.";
                }
            } else if (error.request) {
                errorMsg = "Cannot connect to server. Please make sure the backend is running.";
            } else if (error.code === 'ECONNABORTED') {
                errorMsg = "Request timed out. The server might be busy, please try again.";
            }
            
            const errorMessage = { sender: 'ai', text: errorMsg };
            setChatHistory(prev => [...prev.slice(0, -1), errorMessage]);
        }
    };

    // --- Render Logic ---
    return (
        <div className="flex h-screen bg-background text-foreground font-sans">
            <aside className="w-[300px] bg-card p-6 flex-col flex-shrink-0 hidden sm:flex border-r border-border">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                        <CodexLogo size="default" />
                        <h1 className="text-2xl font-bold text-foreground">Codex.AI</h1>
                    </div>
                    <ThemeToggle />
                </div>
                <div className="flex-grow">
                    <FileUpload
                        appState={appState}
                        fileName={fileName}
                        errorMessage={errorMessage}
                        onFileChange={handleFileChange}
                        onProcessDocument={handleProcessDocument}
                    />
                </div>
                <footer className="text-xs text-muted-foreground text-center">
                    <p>&copy; 2025 Codex.AI RAG Assistant</p>
                </footer>
            </aside>

            <main className="flex-grow flex flex-col bg-background">
                <div className="flex-grow p-2 md:p-6 flex flex-col overflow-hidden">
                    {appState !== 'ready' ? (
                        <WelcomeScreen onFileChange={handleFileChange} />
                    ) : (
                        <ChatWindow history={chatHistory} />
                    )}
                </div>
                <div className="p-4 bg-background border-t border-border">
                    <ChatInput
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onSubmit={handleAskQuestion}
                        isDisabled={appState !== 'ready'}
                    />
                </div>
            </main>
        </div>
    );
};

export default Layout;
