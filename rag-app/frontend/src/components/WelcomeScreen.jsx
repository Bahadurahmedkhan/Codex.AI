import React, { useRef } from 'react';
import { Icons } from './ui/Icons.jsx';
import Button from './ui/Button.jsx';

/**
 * The initial screen shown to the user before a document is processed.
 * It provides a clear call to action and an upload button.
 */
const WelcomeScreen = ({ onFileChange }) => {
    const fileInputRef = useRef(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex-grow flex flex-col justify-center items-center text-center p-4">
            <div className="max-w-md">
                <div className="mx-auto w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-6">
                    <Icons.file className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Welcome to Cortex</h2>
                <p className="text-muted-foreground mb-6">
                    To get started, please upload a PDF document below.
                    Once uploaded, click &quot;Process&quot; to begin your conversation.
                </p>
                
                {/* Hidden file input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".pdf"
                    onChange={onFileChange}
                />
                
                {/* Upload button */}
                <Button 
                    onClick={handleUploadClick}
                    className="w-full max-w-xs"
                >
                    <Icons.file className="w-4 h-4 mr-2" />
                    Upload PDF
                </Button>
            </div>
        </div>
    );
};

export default WelcomeScreen;
