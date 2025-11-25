import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { VideoPlayer } from './components/VideoPlayer';
import { AdminPanel } from './components/AdminPanel';
import { PlayIcon, InfoIcon, PlusIcon, CheckIcon, SkipForwardIcon } from './components/Icons';
import { INITIAL_CONTENT, GUEST_USER, ADMIN_USER, ADMIN_EMAIL } from './constants';
import { ContentItem, UserProfile } from './types';
import { smartFilterContent } from './services/geminiService';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [content, setContent] = useState<ContentItem[]>(INITIAL_CONTENT);
  const [playingContent, setPlayingContent] = useState<ContentItem | null>(null);
  const [aiSearchResults, setAiSearchResults] = useState<string[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile>(GUEST_USER);

  // Watchlist Logic
  const toggleWatchlist = (id: string) => {
    setWatchlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddContent = (item: ContentItem) => {
    // Add new content to the START of the array so it shows up first
    setContent(prev => [item, ...prev]);
  };

  const handleSwitchUser = () => {
    setCurrentUser(prev => {
        const newUser = prev.email === ADMIN_EMAIL ? GUEST_USER : ADMIN_USER;
        if (activeTab === 'admin' && newUser.email !== ADMIN_EMAIL) {
            setActiveTab('home');
        }
        return newUser;
    });
  };

  const getDisplayContent = () => {
    let filtered = content;
    if (activeTab === 'movies') filtered = content.filter(c => c.type === 'movie' || c.type === 'series');
    if (activeTab === 'trailers') filtered = content.filter(c => c.type === 'trailer');

    if (aiSearchResults !== null) {
        return content.filter(c => aiSearchResults.includes(c.id));
    }
    return filtered;
  };

  const handleSmartSearch = async (query: string) => {
    if (!query.trim()) {
        setAiSearchResults(null);
        return;
    }
    setIsSearching(true);
    const contentMap = content.map(c => `${c.id}: ${c.title} (${c.genres.join(', ')} - ${c.description})`).join('\n');
    const matchedIds = await smartFilterContent(query, contentMap);
    setAiSearchResults(matchedIds);
    setIsSearching(false);
    setActiveTab('search_results');
  };

  const featuredContent = content.find(c => c.isTrending) || content[0];
  const displayedContent = getDisplayContent();

  // Netflix-style Horizontal Scroll Row
  const renderContentRow = (title: string, items: ContentItem[], isVertical: boolean = false) => {
      if (items.length === 0) return null;
      
      return (
      <div className="mb-8 md:mb-12 animate-fade-in group/row relative z-10">
          <h2 className="text-md md:text-xl font-bold mb-2 md:mb-3 text-[#e5e5e5] hover:text-white transition-colors cursor-pointer flex items-baseline gap-2 px-4 md:px-12">
            {title} 
            <span className="text-xs text-[#54b9c5] font-semibold opacity-0 group-hover/row:opacity-100 transition-opacity duration-300 hidden md:inline-flex items-center transform translate-y-0">
                Explore All <span className="ml-1 text-lg leading-none">›</span>
            </span>
          </h2>
          
          <div className="group relative">
            {/* Scroll Container */}
            <div className="flex gap-2 md:gap-3 overflow-x-auto no-scrollbar px-4 md:px-12 pb-8 scroll-smooth items-center">
                {items.map((item) => {
                    const inList = watchlist.includes(item.id);
                    return (
                        <div 
                            key={item.id} 
                            className={`
                                relative flex-none 
                                ${isVertical 
                                    ? 'w-[110px] md:w-[180px] aspect-[2/3]' 
                                    : 'w-[220px] md:w-[320px] aspect-video'
                                } 
                                bg-[#141414] rounded-sm cursor-pointer transition-all duration-300 
                                md:hover:scale-105 hover:z-20 hover:shadow-xl origin-center
                            `}
                            onClick={() => setPlayingContent(item)}
                        >
                           <img 
                                src={item.thumbnailUrl} 
                                alt={item.title} 
                                className="w-full h-full object-cover rounded-sm" 
                                loading="lazy"
                           />
                           
                           {/* Mobile Overlay (Always visible bottom strip) */}
                           <div className="md:hidden absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                                <p className="text-[10px] text-white font-bold truncate">{item.title}</p>
                           </div>

                           {/* Desktop Hover Card */}
                           <div className="hidden md:flex absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex-col justify-end p-3 rounded-sm">
                                <div className="flex items-center gap-2 mb-2">
                                    <button className="bg-white text-black p-1.5 rounded-full hover:scale-110 transition-transform">
                                        <PlayIcon className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); toggleWatchlist(item.id); }}
                                        className="bg-black/60 text-white border-2 border-gray-500 p-1 rounded-full hover:border-white hover:scale-110 transition-transform"
                                    >
                                        {inList ? <CheckIcon className="w-3 h-3 text-green-400" /> : <PlusIcon className="w-3 h-3" />}
                                    </button>
                                </div>
                                <h3 className="font-bold text-xs mb-1 text-white">{item.title}</h3>
                                <div className="flex items-center gap-2 text-[10px] text-gray-300">
                                    <span className="text-green-400 font-bold">{item.rating} Match</span>
                                    <span className="border border-gray-500 px-1 rounded-[2px]">HD</span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {item.genres.slice(0, 2).map(g => (
                                        <span key={g} className="text-[9px] text-gray-400">● {g}</span>
                                    ))}
                                </div>
                           </div>
                        </div>
                    )
                })}
            </div>
          </div>
      </div>
  )};

  return (
    <Layout 
        activeTab={activeTab} 
        onTabChange={(t) => { setActiveTab(t); setAiSearchResults(null); }}
        onSearch={handleSmartSearch}
        isSearchingAI={isSearching}
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
    >
      {/* Video Modal */}
      {playingContent && (
        <VideoPlayer 
            content={playingContent} 
            onClose={() => setPlayingContent(null)}
            variant="modal"
            isInWatchlist={watchlist.includes(playingContent.id)}
            onToggleWatchlist={() => toggleWatchlist(playingContent.id)}
        />
      )}

      {/* ADMIN PANEL - PROTECTED */}
      {activeTab === 'admin' && currentUser.email === ADMIN_EMAIL && (
          <AdminPanel onAddContent={handleAddContent} />
      )}

      {/* MAIN BROWSING */}
      {(activeTab === 'home' || activeTab === 'movies' || activeTab === 'trailers' || activeTab === 'search_results') && (
        <>
            {/* HERO SECTION - Netflix Style */}
            {activeTab !== 'trailers' && activeTab !== 'search_results' && (
                <div className="relative h-[65vh] md:h-[90vh] w-full mb-6 md:mb-10 group overflow-hidden">
                    <div className="absolute inset-0">
                        <img 
                            src={featuredContent.thumbnailUrl} 
                            className="w-full h-full object-cover animate-fade-in" 
                            alt="Hero" 
                        />
                        {/* Gradient Overlays for Readability */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/40 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent h-1/2 bottom-0 top-auto"></div>
                    </div>
                    
                    <div className="absolute bottom-20 md:bottom-40 left-4 md:left-16 max-w-xl space-y-4 md:space-y-6 animate-fade-in z-10">
                        <div className="flex items-center gap-2 mb-2">
                             <span className="text-4xl font-black text-netflix-red tracking-tighter">N</span>
                             <span className="text-xs md:text-sm font-bold tracking-[0.2em] text-gray-300 uppercase">Series</span>
                        </div>
                        
                        <h1 className="text-4xl md:text-7xl font-black tracking-tighter drop-shadow-2xl text-white leading-none">
                            {featuredContent.title}
                        </h1>
                        
                        <div className="flex items-center gap-3 text-sm font-bold text-gray-300">
                            <span className="text-green-400">98% Match</span>
                            <span>{featuredContent.year}</span>
                            <span className="border border-gray-500 px-1 py-0.5 text-xs rounded">HD</span>
                            <span>{featuredContent.duration}</span>
                        </div>

                        <p className="text-sm md:text-lg text-gray-100 font-medium drop-shadow-md leading-relaxed line-clamp-3 md:line-clamp-none">
                            {featuredContent.description}
                        </p>
                        
                        <div className="flex gap-3 pt-2">
                            <button 
                                onClick={() => setPlayingContent(featuredContent)}
                                className="bg-white text-black px-6 md:px-8 py-2 md:py-3 rounded-[4px] flex items-center gap-2 md:gap-3 font-bold text-base md:text-xl hover:bg-gray-200 transition-colors"
                            >
                                <PlayIcon className="w-6 h-6 md:w-8 md:h-8" /> Play
                            </button>
                            <button className="bg-[rgba(109,109,110,0.7)] text-white px-6 md:px-8 py-2 md:py-3 rounded-[4px] flex items-center gap-2 md:gap-3 font-bold text-base md:text-xl hover:bg-[rgba(109,109,110,0.4)] transition-colors">
                                <InfoIcon className="w-6 h-6 md:w-8 md:h-8" /> More Info
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className={activeTab === 'search_results' || activeTab === 'trailers' ? "pt-24" : "-mt-20 md:-mt-48 relative z-20 pb-20"}>
                {activeTab === 'home' ? (
                    <>
                        {/* Featured Rows */}
                        {renderContentRow("Trending Now", content.filter(c => c.isTrending), true)} 
                        {renderContentRow("New Releases", content.slice(0, 5))}
                        {renderContentRow("Blockbuster Action", content.filter(c => c.genres.includes('Action')))}
                        {renderContentRow("Sci-Fi & Fantasy", content.filter(c => c.genres.includes('Sci-Fi')))}
                        {renderContentRow("Critically Acclaimed", content.filter(c => c.rating >= 4.8))}
                    </>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 px-6 md:px-12">
                        {displayedContent.map(item => (
                             <div 
                                key={item.id} 
                                className="relative aspect-video bg-[#141414] rounded-sm cursor-pointer transition-all duration-300 hover:scale-105 hover:z-20 hover:shadow-xl"
                                onClick={() => setPlayingContent(item)}
                            >
                                <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover rounded-sm" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-2 flex items-end">
                                    <h3 className="text-xs font-bold text-white">{item.title}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
      )}
    </Layout>
  );
}