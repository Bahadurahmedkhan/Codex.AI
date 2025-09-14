import React, { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';

const ChatWindow = ({ history }) => {
    const scrollRef = useRef(null);

    // Auto-scroll to the bottom on new messages
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history]);

    return (
        <div ref={scrollRef} className="flex-grow p-4 md:p-6 space-y-8 overflow-y-auto">
            {history.map((msg, index) => (
                <ChatMessage key={index} message={msg} />
            ))}
        </div>
    );
};

export default ChatWindow;
