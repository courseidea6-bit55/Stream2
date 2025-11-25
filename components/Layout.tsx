import React, { useState } from 'react';
import { NavItem, UserProfile } from '../types';
import { HomeIcon, MovieIcon, TrailerIcon, AdminIcon, SearchIcon, SparklesIcon } from './Icons';
import { ADMIN_EMAIL } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSearch: (query: string) => void;
  isSearchingAI: boolean;
  currentUser: UserProfile;
  onSwitchUser: () => void;
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Home', path: 'home', icon: <HomeIcon /> },
  { name: 'Movies', path: 'movies', icon: <MovieIcon /> },
  { name: 'Trailers', path: 'trailers', icon: <TrailerIcon /> },
  { name: 'Admin', path: 'admin', icon: <AdminIcon /> },
];

export const Layout: React.FC<LayoutProps> = ({ 
    children, 
    activeTab, 
    onTabChange, 
    onSearch, 
    isSearchingAI, 
    currentUser, 
    onSwitchUser 
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const visibleNavItems = NAV_ITEMS.filter(item => {
      // Only show Admin to the specific admin email
      if (item.path === 'admin') return currentUser.email === ADMIN_EMAIL;
      return true;
  });

  return (
    // changed h-screen to h-[100dvh] for mobile browsers
    <div className="flex h-[100dvh] w-full bg-netflix-black text-white overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-black border-r border-netflix-gray z-20">
        <div className="p-6">
          <h1 className="text-3xl font-bold text-netflix-red tracking-tighter cursor-pointer" onClick={() => onTabChange('home')}>STREAMFLIX</h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {visibleNavItems.map((item) => (
            <button
              key={item.path}
              onClick={() => onTabChange(item.path)}
              className={`flex items-center w-full px-4 py-3 text-lg font-medium rounded-md transition-all duration-200 ${
                activeTab === item.path
                  ? 'bg-netflix-gray text-white border-l-4 border-netflix-red'
                  : 'text-gray-400 hover:text-white hover:bg-gray-900'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-netflix-gray bg-gray-900/50">
            <div className="flex items-center gap-3 mb-3">
                <img src={currentUser.avatar} alt="User Avatar" className="w-10 h-10 rounded-full border border-gray-600" />
                <div className="overflow-hidden">
                    <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-gray-400 truncate max-w-[120px]" title={currentUser.email}>{currentUser.email}</p>
                </div>
            </div>
            <button 
                onClick={onSwitchUser}
                className="w-full py-2 text-xs font-bold uppercase tracking-wider border border-gray-700 rounded bg-black hover:bg-gray-800 hover:border-gray-500 transition-colors text-gray-300"
            >
                Switch Account (Demo)
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative w-full">
        {/* Topbar */}
        <header className="absolute top-0 w-full z-10 p-4 md:p-6 bg-gradient-to-b from-black/90 to-transparent flex justify-between items-center pointer-events-none">
           {/* Mobile Logo */}
           <div className="md:hidden pointer-events-auto mr-4">
             <button className="text-white" onClick={() => onTabChange('home')}>
                <span className="font-black text-netflix-red tracking-tighter text-xl">N</span>
             </button>
           </div>
           
           <div className="flex-1 md:flex-none"></div>

           {/* AI Search Bar */}
           <div className="pointer-events-auto w-full max-w-xs md:max-w-md">
             <form onSubmit={handleSearchSubmit} className="relative group">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask AI..."
                  className="w-full bg-black/50 backdrop-blur-md border border-gray-600 focus:border-netflix-red rounded-full py-2 pl-10 pr-10 text-sm text-white focus:outline-none transition-all"
                />
                <div className="absolute left-3 top-2.5 text-gray-400">
                    <SearchIcon className="w-4 h-4" />
                </div>
                <button type="submit" className="absolute right-2 top-1.5 p-1 bg-netflix-red rounded-full hover:bg-red-700 transition-colors">
                    {isSearchingAI ? (
                         <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <SparklesIcon className="w-4 h-4 text-white" />
                    )}
                </button>
             </form>
           </div>
        </header>

        {/* Content Area */}
        <main className={`flex-1 relative w-full overflow-y-auto overflow-x-hidden scroll-smooth no-scrollbar`}>
          {children}
        </main>
        
        {/* Mobile Bottom Nav - Fixed Z-Index */}
        <nav className="md:hidden flex bg-black/95 backdrop-blur-lg border-t border-netflix-gray py-1 px-2 justify-between z-40 pb-safe">
             {visibleNavItems.map((item) => (
                <button 
                  key={item.path}
                  onClick={() => onTabChange(item.path)}
                  className={`flex flex-col items-center p-2 min-w-[60px] ${activeTab === item.path ? 'text-white' : 'text-gray-500'}`}
                >
                    {React.cloneElement(item.icon as React.ReactElement, { className: `w-6 h-6 ${activeTab === item.path ? 'text-white' : ''}` })}
                    <span className={`text-[10px] mt-1 ${activeTab === item.path ? 'font-bold' : 'font-medium'}`}>{item.name}</span>
                </button>
             ))}
        </nav>
      </div>
    </div>
  );
};