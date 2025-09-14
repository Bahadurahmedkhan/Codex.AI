import React, { useRef } from 'react';
import { Icons } from './ui/Icons.jsx';
import Button from './ui/Button.jsx';

/**
 * FileUpload component handles the UI for selecting and processing a document.
 * It receives state and handler functions as props from its parent (Layout).
 */
const FileUpload = ({ appState, fileName, errorMessage, onFileChange, onProcessDocument }) => {
    const fileInputRef = useRef(null);

    const getStatusInfo = () => {
        switch(appState) {
            case 'processing':
                return { text: 'Processing...', color: 'text-yellow-400' };
            case 'ready':
                return { text: 'Ready', color: 'text-green-400' };
            case 'error':
                 return { text: 'Error', color: 'text-red-400' };
            default:
                 return { text: 'Waiting for file', color: 'text-muted-foreground' };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <div className="p-4 rounded-lg bg-card border border-border space-y-4">
            <div className="flex items-center gap-3">
                <Icons.file className="w-6 h-6 text-muted-foreground" />
                <div className="flex-grow">
                    <p className="text-sm font-medium text-foreground truncate" title={fileName || "No file selected"}>
                        {fileName || "No file selected"}
                    </p>
                    <p className={`text-xs ${statusInfo.color}`}>{statusInfo.text}</p>
                </div>
            </div>

            {/* Hidden file input, triggered by the button */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf"
                onChange={onFileChange}
            />

            {/* Error message display */}
            {errorMessage && (
                <div className="p-3 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
                </div>
            )}

            <div className="flex gap-2">
                <Button variant="secondary" className="w-full" onClick={() => fileInputRef.current.click()}>
                    Change PDF
                </Button>
                <Button 
                    className="w-full"
                    onClick={onProcessDocument}
                    disabled={!fileName || appState === 'processing' || appState === 'ready'}
                >
                    {appState === 'processing' ? <Icons.spinner className="h-4 w-4"/> : 'Process'}
                </Button>
            </div>
        </div>
    );
};

export default FileUpload;
