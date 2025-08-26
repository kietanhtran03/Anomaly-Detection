import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlignJustify, X, Globe, LogOut, Home, UploadCloud, History, Settings } from 'lucide-react';
import { getCurrentUser, signOut } from '../lib/supabase';
import { User } from '../types';

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user as User || null);
      setIsLoading(false);
    };
    
    checkUser();
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const changeLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'vi' : 'en');
  };

  const handleLogout = async () => {
    await signOut();
    setCurrentUser(null);
    navigate('/login');
  };

  return (
    <nav className="bg-[#1E2F4D] text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="text-xl font-bold flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2 text-[#00A3B4]"
            >
              <circle cx="12" cy="12" r="9"></circle>
              <path d="m9 12 2 2 4-4"></path>
            </svg>
            {t('appName')}
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="hover:text-[#00A3B4] transition-colors flex items-center">
              <Home size={18} className="mr-1" />
              {t('dashboard')}
            </Link>
            <Link to="/upload" className="hover:text-[#00A3B4] transition-colors flex items-center">
              <UploadCloud size={18} className="mr-1" />
              {t('upload')}
            </Link>
            <Link to="/history" className="hover:text-[#00A3B4] transition-colors flex items-center">
              <History size={18} className="mr-1" />
              {t('history')}
            </Link>
            <Link to="/settings" className="hover:text-[#00A3B4] transition-colors flex items-center">
              <Settings size={18} className="mr-1" />
              {t('settings')}
            </Link>
            
            <button 
              onClick={changeLanguage} 
              className="hover:text-[#00A3B4] transition-colors flex items-center"
            >
              <Globe size={18} className="mr-1" />
              {i18n.language === 'en' ? 'VI' : 'EN'}
            </button>
            
            {!isLoading && (
              currentUser ? (
                <button 
                  onClick={handleLogout} 
                  className="bg-[#00A3B4] hover:bg-[#008999] px-4 py-2 rounded-md flex items-center transition-colors"
                >
                  <LogOut size={18} className="mr-1" />
                  {t('logout')}
                </button>
              ) : (
                <Link 
                  to="/login" 
                  className="bg-[#00A3B4] hover:bg-[#008999] px-4 py-2 rounded-md transition-colors"
                >
                  {t('login')}
                </Link>
              )
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={toggleMenu}>
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <AlignJustify className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-4 border-t border-gray-700">
            <Link 
              to="/" 
              className="block py-2 hover:text-[#00A3B4] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Home size={18} className="inline mr-2" />
              {t('dashboard')}
            </Link>
            <Link 
              to="/upload" 
              className="block py-2 hover:text-[#00A3B4] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <UploadCloud size={18} className="inline mr-2" />
              {t('upload')}
            </Link>
            <Link 
              to="/history" 
              className="block py-2 hover:text-[#00A3B4] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <History size={18} className="inline mr-2" />
              {t('history')}
            </Link>
            <Link 
              to="/settings" 
              className="block py-2 hover:text-[#00A3B4] transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Settings size={18} className="inline mr-2" />
              {t('settings')}
            </Link>
            
            <button 
              onClick={() => {
                changeLanguage();
                setIsOpen(false);
              }}
              className="block w-full text-left py-2 hover:text-[#00A3B4] transition-colors"
            >
              <Globe size={18} className="inline mr-2" />
              {i18n.language === 'en' ? 'Tiếng Việt' : 'English'}
            </button>
            
            {!isLoading && (
              currentUser ? (
                <button 
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left py-2 hover:text-[#00A3B4] transition-colors"
                >
                  <LogOut size={18} className="inline mr-2" />
                  {t('logout')}
                </button>
              ) : (
                <Link 
                  to="/login"
                  onClick={() => setIsOpen(false)} 
                  className="block py-2 hover:text-[#00A3B4] transition-colors"
                >
                  {t('login')}
                </Link>
              )
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;