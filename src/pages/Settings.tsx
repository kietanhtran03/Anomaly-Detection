import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Bell, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [sensitivityThreshold, setSensitivityThreshold] = useState(0.1);
  const [language, setLanguage] = useState(i18n.language);
  const [notifications, setNotifications] = useState(true);
  
  const handleChangeLanguage = (lang: string) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };
  
  const handleSave = () => {
    // In a real app, this would save to backend/localStorage
    toast.success(t('settingsSaved'));
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {t('settings')}
      </h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button className="text-[#00A3B4] border-[#00A3B4] flex-grow border-b-2 py-4 px-1 text-center font-medium">
              {t('generalSettings')}
            </button>
          </nav>
        </div>
        
        <div className="p-6">
          <div className="space-y-6">
            {/* Language Settings */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Globe className="w-5 h-5 mr-2 text-gray-500" />
                {t('language')}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {t('selectPreferredLanguage')}
              </p>
              <div className="mt-3 flex items-center space-x-4">
                <button
                  onClick={() => handleChangeLanguage('en')}
                  className={`px-4 py-2 text-sm font-medium rounded-md ${
                    language === 'en'
                      ? 'bg-[#00A3B4] text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => handleChangeLanguage('vi')}
                  className={`px-4 py-2 text-sm font-medium rounded-md ${
                    language === 'vi'
                      ? 'bg-[#00A3B4] text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Tiếng Việt
                </button>
              </div>
            </div>
            
            {/* Notification Settings */}
            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Bell className="w-5 h-5 mr-2 text-gray-500" />
                {t('notifications')}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {t('notificationSettings')}
              </p>
              <div className="mt-3">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={() => setNotifications(!notifications)}
                    className="rounded border-gray-300 text-[#00A3B4] shadow-sm focus:border-[#00A3B4] focus:ring focus:ring-[#00A3B4] focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">{t('enableNotifications')}</span>
                </label>
              </div>
            </div>
            
            {/* Algorithm Settings */}
            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Lock className="w-5 h-5 mr-2 text-gray-500" />
                {t('algorithmSettings')}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {t('anomalyDetectionSettings')}
              </p>
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('sensitivityThreshold')} ({sensitivityThreshold})
                </label>
                <input
                  type="range"
                  min="0.01"
                  max="0.5"
                  step="0.01"
                  value={sensitivityThreshold}
                  onChange={(e) => setSensitivityThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{t('lessSensitive')}</span>
                  <span>{t('moreSensitive')}</span>
                </div>
              </div>
            </div>
            
            <div className="pt-6 flex justify-end">
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-[#1E2F4D] text-white rounded-md hover:bg-[#16233A] flex items-center transition-colors"
              >
                <Save className="w-4 h-4 mr-2" />
                {t('saveSettings')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;