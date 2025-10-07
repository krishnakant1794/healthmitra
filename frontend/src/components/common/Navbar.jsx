import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { GlobeAltIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from '@headlessui/react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('i18nextLng', lng);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white-custom shadow-md border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left: Logo & Name */}
          <Link to="/" className="flex items-center space-x-2">
            <GlobeAltIcon className="h-6 w-6 text-brand-cyan" aria-hidden="true" />
            <span className="text-2xl font-bold text-gray-800">{t('app_name')}</span>
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center space-x-4">
            
            {/* Language Selector (Menu) */}
            <Menu as="div" className="relative">
              <MenuButton 
                className="p-2 rounded-full text-gray-600 hover:text-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                aria-label="Language Selector"
              >
                <GlobeAltIcon className="h-6 w-6" />
              </MenuButton>
              <Transition
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <MenuItems className="absolute right-0 mt-2 w-32 origin-top-right bg-white-custom border border-gray-200 divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                  <div className="py-1">
                    {languages.map((lang) => (
                      <MenuItem key={lang.code}>
                        {({ focus }) => (
                          <button
                            onClick={() => changeLanguage(lang.code)}
                            className={`${
                              focus ? 'bg-brand-cyan/20' : ''
                            } ${
                              i18n.language === lang.code ? 'font-bold text-brand-cyan' : 'text-gray-700'
                            } block w-full text-left px-4 py-2 text-sm`}
                          >
                            {lang.name}
                          </button>
                        )}
                      </MenuItem>
                    ))}
                  </div>
                </MenuItems>
              </Transition>
            </Menu>

            {user ? (
              // Logged In State
              <Menu as="div" className="relative">
                <MenuButton className="p-1 rounded-full text-gray-600 hover:text-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-cyan" aria-label="User Menu">
                  {user.photoURL ? (
                    <img className="h-8 w-8 rounded-full" src={user.photoURL} alt={user.displayName || 'User'} />
                  ) : (
                    <UserCircleIcon className="h-8 w-8" />
                  )}
                </MenuButton>
                <Transition
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <MenuItems className="absolute right-0 mt-2 w-48 origin-top-right bg-white-custom border border-gray-200 divide-y divide-gray-100 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <div className="py-1">
                      <MenuItem>
                        {({ focus }) => (
                          <Link
                            to="/profile"
                            className={`${focus ? 'bg-brand-cyan/20' : ''} block px-4 py-2 text-sm text-gray-700`}
                          >
                            {t('profile')}
                          </Link>
                        )}
                      </MenuItem>
                      <MenuItem>
                        {({ focus }) => (
                          <Link
                            to="/history"
                            className={`${focus ? 'bg-brand-cyan/20' : ''} block px-4 py-2 text-sm text-gray-700`}
                          >
                            {t('health_history')}
                          </Link>
                        )}
                      </MenuItem>
                    </div>
                    <div className="py-1">
                      <MenuItem>
                        {({ focus }) => (
                          <button
                            onClick={handleLogout}
                            className={`${focus ? 'bg-red-100 text-red-700' : 'text-gray-700'} block w-full text-left px-4 py-2 text-sm`}
                          >
                            {t('logout')}
                          </button>
                        )}
                      </MenuItem>
                    </div>
                  </MenuItems>
                </Transition>
              </Menu>
            ) : (
              // Logged Out State
              <Button onClick={() => navigate('/login')} variant="primary" aria-label={t('login')}>
                {t('login')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;