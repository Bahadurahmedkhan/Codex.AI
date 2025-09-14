import React from 'react';
import { Icons } from './ui/Icons.jsx';

const ChatMessage = ({ message }) => {
    const { sender, text } = message;
    const isBot = sender === 'ai';

    // A simple function to render text with newlines
    const renderText = (txt) => {
        return txt.split('\n').map((line, index) => (
            <React.Fragment key={index}>
                {line}
                <br />
            </React.Fragment>
        ));
    };

    return (
        <div className={`flex items-start gap-4 ${!isBot && 'flex-row-reverse'}`}>
            <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center ${isBot ? 'bg-primary' : 'bg-muted-foreground'}`}>
                {isBot ? <Icons.bot className="w-5 h-5 text-primary-foreground" /> : <Icons.user className="w-5 h-5 text-muted" />}
            </div>
            <div className={`p-4 rounded-lg max-w-lg shadow-sm ${isBot ? 'bg-card' : 'bg-primary text-primary-foreground'}`}>
                <p className="text-base whitespace-pre-wrap">{renderText(text)}</p>
            </div>
        </div>
    );
};

export default ChatMessage;
