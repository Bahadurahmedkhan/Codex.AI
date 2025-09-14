import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import CodexLogo from './CodexLogo.jsx';
import { Icons } from './ui/Icons.jsx';
import Button from './ui/Button.jsx';

// Constants for better maintainability
const ANIMATION_DELAYS = {
  LOGO: '0.2s',
  TITLE: '0.4s',
  SUBTITLE: '0.6s',
  DESCRIPTION: '0.8s',
  BUTTON: '1s',
  FEATURES: '1.2s'
};

const COLORS = {
  PRIMARY: '#039BE5',
  ACCENT: '#FFCA28',
  BACKGROUND: '#263238'
};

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
 * Particle class for managing individual particle behavior
 */
class Particle {
  constructor(x, y, directionX, directionY, size, color) {
    this.x = x;
    this.y = y;
    this.directionX = directionX;
    this.directionY = directionY;
    this.size = size;
    this.color = color;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  update(canvas, ctx) {
    // Bounce off edges
    if (this.x > canvas.width || this.x < 0) {
      this.directionX = -this.directionX;
    }
    if (this.y > canvas.height || this.y < 0) {
      this.directionY = -this.directionY;
    }
    
    // Update position
    this.x += this.directionX;
    this.y += this.directionY;
    
    // Draw particle
    this.draw(ctx);
  }
}

/**
 * Renders an animated particle background on a canvas.
 * Optimized for performance with proper cleanup and memoization.
 */
const ParticleCanvas = React.memo(() => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const particlesRef = useRef([]);

  // Memoize particle configuration
  const particleConfig = useMemo(() => ({
    color: 'rgba(255, 202, 40, 0.4)',
    minSize: 1,
    maxSize: 3,
    maxSpeed: 0.2,
    density: 9000 // particles per pixel area
  }), []);

  const initializeParticles = useCallback((canvas) => {
    const numberOfParticles = Math.floor((canvas.height * canvas.width) / particleConfig.density);
    const particles = [];

    for (let i = 0; i < numberOfParticles; i++) {
      const size = Math.random() * (particleConfig.maxSize - particleConfig.minSize) + particleConfig.minSize;
      const x = Math.random() * (canvas.width - size * 2) + size;
      const y = Math.random() * (canvas.height - size * 2) + size;
      const directionX = (Math.random() * particleConfig.maxSpeed * 2) - particleConfig.maxSpeed;
      const directionY = (Math.random() * particleConfig.maxSpeed * 2) - particleConfig.maxSpeed;

      particles.push(new Particle(x, y, directionX, directionY, size, particleConfig.color));
    }

    particlesRef.current = particles;
  }, [particleConfig]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particlesRef.current.forEach(particle => {
      particle.update(canvas, ctx);
    });

    animationFrameRef.current = requestAnimationFrame(animate);
  }, []);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initializeParticles(canvas);
  }, [initializeParticles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Initialize particles
    initializeParticles(canvas);

    // Start animation
    animate();

    // Add resize listener
    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate, handleResize, initializeParticles]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
});

ParticleCanvas.displayName = 'ParticleCanvas';


/**
 * Feature card component for displaying app features
 */
const FeatureCard = React.memo(({ icon: Icon, title, description, className = "" }) => (
  <div className={`flex flex-col items-center ${className}`}>
    <div className="w-12 h-12 bg-gray-800/50 backdrop-blur-sm rounded-lg flex items-center justify-center mb-4">
      <Icon className="w-6 h-6 text-[#FFCA28]" />
    </div>
    <h3 className="font-semibold text-white mb-2">{title}</h3>
    <p className="text-sm text-gray-400">{description}</p>
  </div>
));

FeatureCard.displayName = 'FeatureCard';
FeatureCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  className: PropTypes.string
};

/**
 * CSS animations for the welcome page
 * In a production app, these would be in a global CSS file
 */
const WelcomeStyles = () => (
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
);

/**
 * The initial welcome page shown when the app first loads.
 * Provides a landing page with a "Get Started" button to enter the main application.
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onGetStarted - Callback function when user clicks "Get Started"
 * @returns {JSX.Element} The welcome page component
 */
const InitialWelcome = ({ onGetStarted }) => {
  // Memoize feature data to prevent unnecessary re-renders
  const features = useMemo(() => [
    {
      icon: Icons.file,
      title: "Upload Documents",
      description: "Simply upload your files to get started"
    },
    {
      icon: Icons.messageCircle,
      title: "Ask Questions", 
      description: "Chat with your content using natural language"
    },
    {
      icon: Icons.brain,
      title: "Get Insights",
      description: "Receive intelligent answers based on context"
    }
  ], []);

  return (
    <div className="min-h-screen bg-[#263238] text-white flex flex-col items-center justify-center p-4 overflow-hidden relative">
      <ParticleCanvas />
      <WelcomeStyles />
      
      <div className="max-w-2xl text-center z-10">
        <AnimatedCodexLogo />
        
        <h1 
          className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in-up" 
          style={{ animationDelay: ANIMATION_DELAYS.TITLE }}
        >
          Welcome to <span style={{ color: COLORS.PRIMARY }}>Codex</span> <span style={{ color: COLORS.ACCENT }}>AI</span>
        </h1>
        
        <p 
          className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed animate-fade-in-up" 
          style={{ animationDelay: ANIMATION_DELAYS.SUBTITLE }}
        >
          Your intelligent document assistant powered by ancient wisdom and modern AI.
        </p>
        
        <p 
          className="text-base md:text-lg text-gray-400 mb-12 max-w-lg mx-auto leading-relaxed animate-fade-in-up" 
          style={{ animationDelay: ANIMATION_DELAYS.DESCRIPTION }}
        >
          Upload your documents and start having intelligent conversations with your content. 
          Ask questions, get insights, and explore your knowledge like never before.
        </p>
        
        <div 
          className="animate-fade-in-up" 
          style={{ animationDelay: ANIMATION_DELAYS.BUTTON }}
        >
          <Button 
            onClick={onGetStarted}
            size="lg"
            className="px-8 py-4 text-lg font-semibold text-white bg-[#039BE5] hover:bg-[#0288D1] transform hover:scale-105 transition-transform duration-300 animate-subtle-glow"
          >
            <Icons.arrowRight className="w-5 h-5 mr-2" />
            Get Started
          </Button>
        </div>

        <div 
          className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center animate-fade-in-up" 
          style={{ animationDelay: ANIMATION_DELAYS.FEATURES }}
        >
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// PropTypes for the main component
InitialWelcome.propTypes = {
  onGetStarted: PropTypes.func.isRequired
};

// Memoize the component to prevent unnecessary re-renders
export default React.memo(InitialWelcome);
