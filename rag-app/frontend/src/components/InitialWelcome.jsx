import React, { useEffect, useRef } from 'react';
import CodexLogo from './CodexLogo.jsx';

// Using inline SVGs to make the component self-contained.
// In a real app, these would likely be in their own file.
const Icons = {
  arrowRight: (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  ),
  file: (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
    </svg>
  ),
  messageCircle: (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  ),
  brain: (props) => (
     <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.9-3.35 2.5 2.5 0 0 1 2.23-4.29 2.5 2.5 0 0 1 .1-4.98A2.5 2.5 0 0 1 9.5 2z" />
        <path d="M14.5 2a2.5 2.5 0 0 0-2.5 2.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.9-3.35 2.5 2.5 0 0 0-2.23-4.29 2.5 2.5 0 0 0-.1-4.98A2.5 2.5 0 0 0 14.5 2z" />
    </svg>
  ),
};

// Assuming a simple Button component structure
const Button = ({ onClick, size, className, children }) => (
    <button onClick={onClick} className={`${className} ${size === 'lg' ? 'text-lg' : ''} inline-flex items-center justify-center rounded-full font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2`}>
        {children}
    </button>
);

/**
 * Animated Logo Component
 * Renders the Codex AI SVG logo with CSS animations.
 */
const AnimatedCodexLogo = () => (
    <div className="mx-auto mb-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <CodexLogo size="xlarge" />
    </div>
);

/**
 * Renders an animated particle background on a canvas.
 */
const ParticleCanvas = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        let particlesArray;

        class Particle {
            constructor(x, y, directionX, directionY, size, color) {
                this.x = x; this.y = y; this.directionX = directionX; this.directionY = directionY; this.size = size; this.color = color;
            }
            draw() {
                ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false); ctx.fillStyle = this.color; ctx.fill();
            }
            update() {
                if (this.x > canvas.width || this.x < 0) { this.directionX = -this.directionX; }
                if (this.y > canvas.height || this.y < 0) { this.directionY = -this.directionY; }
                this.x += this.directionX; this.y += this.directionY; this.draw();
            }
        }

        function init() {
            particlesArray = [];
            let numberOfParticles = (canvas.height * canvas.width) / 9000;
            for (let i = 0; i < numberOfParticles; i++) {
                let size = (Math.random() * 2) + 1;
                let x = (Math.random() * ((window.innerWidth - size * 2) - (size * 2)) + size * 2);
                let y = (Math.random() * ((window.innerHeight - size * 2) - (size * 2)) + size * 2);
                let directionX = (Math.random() * .4) - .2;
                let directionY = (Math.random() * .4) - .2;
                let color = 'rgba(255, 202, 40, 0.4)';
                particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
            }
        }

        let animationFrameId;
        function animate() {
            animationFrameId = requestAnimationFrame(animate);
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            for (let i = 0; i < particlesArray.length; i++) { particlesArray[i].update(); }
        }

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            init();
        };

        init();
        animate();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-0"></canvas>;
}


/**
 * The initial welcome page shown when the app first loads.
 * Provides a landing page with a "Get Started" button to enter the main application.
 */
const InitialWelcome = ({ onGetStarted }) => {
    return (
        <div className="min-h-screen bg-[#263238] text-white flex flex-col items-center justify-center p-4 overflow-hidden relative">
             <ParticleCanvas />
             {/* Styles for Animations. In a real app, these would be in a global CSS file. */}
            <style>
                {`
                    @keyframes fade-in-up {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }
                    
                    @keyframes subtle-glow {
                        0%, 100% { box-shadow: 0 0 15px 0px rgba(255, 202, 40, 0.4); }
                        50% { box-shadow: 0 0 25px 5px rgba(255, 202, 40, 0.6); }
                    }
                    .animate-subtle-glow { animation: subtle-glow 3s infinite ease-in-out; }
                `}
            </style>
            <div className="max-w-2xl text-center z-10">
                
                <AnimatedCodexLogo />
                
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                    Welcome to <span style={{ color: '#039BE5' }}>Codex</span> <span style={{ color: '#FFCA28' }}>AI</span>
                </h1>
                
                <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                    Your intelligent document assistant powered by ancient wisdom and modern AI.
                </p>
                
                <p className="text-base md:text-lg text-gray-400 mb-12 max-w-lg mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                    Upload your documents and start having intelligent conversations with your content. Ask questions, get insights, and explore your knowledge like never before.
                </p>
                
                <div className="animate-fade-in-up" style={{ animationDelay: '1s' }}>
                    <Button 
                        onClick={onGetStarted}
                        size="lg"
                        className="px-8 py-4 text-lg font-semibold text-white bg-[#039BE5] hover:bg-[#0288D1] transform hover:scale-105 transition-transform duration-300 animate-subtle-glow"
                    >
                        <Icons.arrowRight className="w-5 h-5 mr-2" />
                        Get Started
                    </Button>
                </div>

                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center animate-fade-in-up" style={{ animationDelay: '1.2s' }}>
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-800/50 backdrop-blur-sm rounded-lg flex items-center justify-center mb-4">
                            <Icons.file className="w-6 h-6 text-[#FFCA28]" />
                        </div>
                        <h3 className="font-semibold text-white mb-2">Upload Documents</h3>
                        <p className="text-sm text-gray-400">
                            Simply upload your files to get started
                        </p>
                    </div>
                    
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-800/50 backdrop-blur-sm rounded-lg flex items-center justify-center mb-4">
                            <Icons.messageCircle className="w-6 h-6 text-[#FFCA28]" />
                        </div>
                        <h3 className="font-semibold text-white mb-2">Ask Questions</h3>
                        <p className="text-sm text-gray-400">
                            Chat with your content using natural language
                        </p>
                    </div>
                    
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-800/50 backdrop-blur-sm rounded-lg flex items-center justify-center mb-4">
                            <Icons.brain className="w-6 h-6 text-[#FFCA28]" />
                        </div>
                        <h3 className="font-semibold text-white mb-2">Get Insights</h3>
                        <p className="text-sm text-gray-400">
                            Receive intelligent answers based on context
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InitialWelcome;
