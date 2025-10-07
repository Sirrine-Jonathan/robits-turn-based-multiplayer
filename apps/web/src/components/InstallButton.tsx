import React, { useState, useEffect } from 'react';
import { canInstall, showInstallPrompt, isInstalled } from '../utils/pwa';

export const InstallButton: React.FC = () => {
  const [canShowInstall, setCanShowInstall] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  useEffect(() => {
    const checkInstallStatus = () => {
      setCanShowInstall(canInstall());
      setIsAppInstalled(isInstalled());
    };

    checkInstallStatus();
    
    // Check periodically for install prompt availability
    const interval = setInterval(checkInstallStatus, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const handleInstall = async () => {
    const installed = await showInstallPrompt();
    if (installed) {
      setCanShowInstall(false);
      setIsAppInstalled(true);
    }
  };

  if (isAppInstalled || !canShowInstall) {
    return null;
  }

  return (
    <button
      onClick={handleInstall}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
    >
      Install App
    </button>
  );
};
