import React, { useState } from 'react';
import Layout from './components/layout/Layout';
import InitialWelcome from './components/InitialWelcome';

function App() {
  const [showMainApp, setShowMainApp] = useState(false);

  const handleGetStarted = () => {
    setShowMainApp(true);
  };

  if (!showMainApp) {
    return <InitialWelcome onGetStarted={handleGetStarted} />;
  }

  return <Layout />;
}

export default App;
