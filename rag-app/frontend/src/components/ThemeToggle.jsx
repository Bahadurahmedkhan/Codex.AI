import React from 'react';
import { Icons } from './ui/Icons.jsx';
import Button from './ui/Button.jsx';

const ThemeToggle = () => {
    const changeTheme = (newTheme) => {
        // Save theme to localStorage
        localStorage.setItem('codex-ai-theme', newTheme);
        
        // Apply theme immediately with both class and inline styles
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        
        if (newTheme === 'dark') {
            root.classList.add('dark');
            // Dark theme: Blue and Yellow combination (matching welcome page)
            root.style.setProperty('--background', '200 15% 15%', 'important'); // Dark blue-grey #263238
            root.style.setProperty('--foreground', '0 0% 95%', 'important'); // White text
            root.style.setProperty('--card', '200 15% 18%', 'important'); // Slightly lighter dark blue-grey
            root.style.setProperty('--card-foreground', '0 0% 95%', 'important');
            root.style.setProperty('--primary', '201 100% 45%', 'important'); // Blue #039BE5
            root.style.setProperty('--primary-foreground', '0 0% 100%', 'important'); // White
            root.style.setProperty('--secondary', '200 15% 25%', 'important'); // Medium blue-grey
            root.style.setProperty('--secondary-foreground', '0 0% 95%', 'important');
            root.style.setProperty('--muted', '200 15% 25%', 'important'); // Medium blue-grey
            root.style.setProperty('--muted-foreground', '0 0% 70%', 'important');
            root.style.setProperty('--border', '200 15% 25%', 'important'); // Medium blue-grey
            root.style.setProperty('--input', '200 15% 25%', 'important'); // Medium blue-grey
            root.style.setProperty('--ring', '201 100% 45%', 'important'); // Blue #039BE5
            root.style.setProperty('--accent', '45 100% 55%', 'important'); // Yellow #FFCA28
            root.style.setProperty('--accent-foreground', '0 0% 20%', 'important'); // Dark text for yellow
        } else {
            root.classList.add('light');
            // Light theme: Off-white and Blue combination (matching welcome page)
            root.style.setProperty('--background', '0 0% 98%', 'important'); // Slightly darker white (off-white)
            root.style.setProperty('--foreground', '0 0% 20%', 'important'); // Dark grey text
            root.style.setProperty('--card', '0 0% 99%', 'important'); // Very light off-white
            root.style.setProperty('--card-foreground', '0 0% 20%', 'important');
            root.style.setProperty('--primary', '201 100% 45%', 'important'); // Blue #039BE5
            root.style.setProperty('--primary-foreground', '0 0% 100%', 'important'); // White
            root.style.setProperty('--secondary', '0 0% 94%', 'important'); // Light grey
            root.style.setProperty('--secondary-foreground', '0 0% 20%', 'important');
            root.style.setProperty('--muted', '0 0% 94%', 'important'); // Light grey
            root.style.setProperty('--muted-foreground', '0 0% 50%', 'important');
            root.style.setProperty('--border', '0 0% 88%', 'important'); // Medium light grey
            root.style.setProperty('--input', '0 0% 94%', 'important'); // Light grey
            root.style.setProperty('--ring', '201 100% 45%', 'important'); // Blue #039BE5
            root.style.setProperty('--accent', '201 100% 45%', 'important'); // Blue #039BE5
            root.style.setProperty('--accent-foreground', '0 0% 100%', 'important'); // White
        }
        
        // Force a style recalculation
        root.style.display = 'none';
        root.offsetHeight; // Trigger reflow
        root.style.display = '';
        
        // Debug: Log the applied styles
        console.log('Theme applied:', newTheme);
        console.log('Background color:', getComputedStyle(root).getPropertyValue('--background'));
        console.log('Foreground color:', getComputedStyle(root).getPropertyValue('--foreground'));
        console.log('Document classes:', root.className);
    };

    return (
        <div className="flex gap-1">
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => changeTheme('light')}
                aria-label="Light theme"
                title="Light Theme"
            >
                <Icons.sun className="w-4 h-4" />
            </Button>
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => changeTheme('dark')}
                aria-label="Dark theme"
                title="Dark Theme"
            >
                <Icons.moon className="w-4 h-4" />
            </Button>
        </div>
    );
};

export default ThemeToggle;
