import React from 'react';
import Button from './ui/Button.jsx';
import { Icons } from './ui/Icons.jsx';

const ChatInput = ({ value, onChange, onSubmit, isDisabled }) => {
    return (
        <form onSubmit={onSubmit} className="flex items-center gap-4">
            <input
                type="text"
                value={value}
                onChange={onChange}
                placeholder={isDisabled ? "Please process a document first..." : "Ask anything about your document..."}
                disabled={isDisabled}
                className="w-full p-4 bg-card rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
                aria-label="Chat input"
            />
            <Button
                type="submit"
                size="iconLg"
                disabled={isDisabled || !value.trim()}
                aria-label="Send message"
            >
                <Icons.send className="w-6 h-6" />
            </Button>
        </form>
    );
};

export default ChatInput;
