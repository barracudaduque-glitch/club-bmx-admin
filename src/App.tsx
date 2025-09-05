import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { DashboardTab } from './components/DashboardTab';
import { StudentsTab } from './components/StudentsTab';
import { SettingsTab } from './components/SettingsTab';
import { ClubSettings } from './types';
import { storage } from './utils/storage';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState<ClubSettings>({
    clubName: 'Club BMX',
    currency: 'COP',
    thousandsSeparator: true,
    theme: 'light',
    language: 'es',
    logo: null,
    signature: null
  });

  useEffect(() => {
    const savedSettings = storage.getSettings();
    setSettings(savedSettings);
    
    // Aplicar tema
    if (savedSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleSettingsChange = (newSettings: ClubSettings) => {
    setSettings(newSettings);
    
    // Aplicar tema inmediatamente
    if (newSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab settings={settings} />;
      case 'students':
        return <StudentsTab settings={settings} />;
      case 'settings':
        return <SettingsTab settings={settings} onSettingsChange={handleSettingsChange} />;
      default:
        return <DashboardTab settings={settings} />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${
      settings.theme === 'dark' ? 'dark bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                {settings.logo && (
                  <img 
                    src={settings.logo} 
                    alt="Logo" 
                    className="h-10 w-10 object-contain"
                  />
                )}
                <h1 className="text-xl font-bold text-gray-900">
                  {settings.clubName}
                </h1>
              </div>
              <div className="text-sm text-gray-500">
                Sistema de Gestión BMX
              </div>
            </div>
          </div>
        </header>

        {/* Navigation */}
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1">
          {renderActiveTab()}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="text-center text-sm text-gray-500">
              © 2025 {settings.clubName}. Sistema de gestión para clubs deportivos.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;