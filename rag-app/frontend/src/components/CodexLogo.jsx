import React from 'react';

/**
 * Codex AI Logo Component
 * Renders the Codex AI SVG logo with CSS animations.
 * Can be used in different sizes and contexts.
 */
const CodexLogo = ({ size = 'default', className = '' }) => {
    const sizeClasses = {
        small: 'w-6 h-6',
        default: 'w-8 h-8',
        medium: 'w-12 h-12',
        large: 'w-16 h-16',
        xlarge: 'w-32 h-32'
    };

    return (
        <div className={`${sizeClasses[size]} ${className}`}>
            <svg className="w-full h-full" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <style>
                    {`
                        .book-outline { stroke: #039BE5; stroke-width: 8; fill: none; }
                        .page-lines { stroke: #039BE5; stroke-width: 5; fill: none; opacity: 0; animation: fade-in 1.5s ease-in forwards 2s; }
                        .circuit-path { stroke: #FFCA28; stroke-width: 5; fill: none; stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: draw-circuit 3s ease-in-out forwards 0.5s; }
                        @keyframes draw-circuit { to { stroke-dashoffset: 0; } }
                        @keyframes fade-in { to { opacity: 1; } }
                    `}
                </style>
                <path className="book-outline" d="M20,180 Q100,150 180,180 L180,20 L100,40 L20,20 Z M100,40 L100,165"/>
                <g className="page-lines">
                    <line x1="35" y1="50" x2="85" y2="50" />
                    <line x1="35" y1="70" x2="85" y2="70" />
                    <line x1="35" y1="90" x2="85" y2="90" />
                    <line x1="35" y1="110" x2="85" y2="110" />
                    <line x1="35" y1="130" x2="85" y2="130" />
                </g>
                <g className="circuit-path">
                    <path d="M115,110 C130,110 130,90 145,90"/>
                    <path d="M115,110 H 100"/>
                    <path d="M145,90 C160,90 160,70 175,70"/>
                    <path d="M145,90 C160,90 160,110 175,110"/>
                    <path d="M115,110 C130,110 130,130 145,130"/>
                    <path d="M145,130 C160,130 160,150 175,150"/>
                    <circle cx="145" cy="90" r="5" fill="#FFCA28" />
                    <circle cx="115" cy="110" r="5" fill="#FFCA28" />
                    <circle cx="145" cy="130" r="5" fill="#FFCA28" />
                    <circle cx="175" cy="70" r="5" fill="#FFCA28" />
                    <circle cx="175" cy="110" r="5" fill="#FFCA28" />
                    <circle cx="175" cy="150" r="5" fill="#FFCA28" />
                </g>
            </svg>
        </div>
    );
};

export default CodexLogo;
