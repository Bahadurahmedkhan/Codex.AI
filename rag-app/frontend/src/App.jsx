import React, { useState } from 'react';
import Layout from './components/layout/Layout';
import InitialWelcome from './components/InitialWelcome';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [showMainApp, setShowMainApp] = useState(false);

  const handleGetStarted = () => {
    setShowMainApp(true);
  };

  if (!showMainApp) {
    return (
      <ErrorBoundary>
        <InitialWelcome onGetStarted={handleGetStarted} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Layout />
    </ErrorBoundary>
  );
}

export default App;
