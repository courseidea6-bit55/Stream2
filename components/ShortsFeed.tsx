import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ContentItem } from '../types';
import { VideoPlayer } from './VideoPlayer';
import { getRandomShorts } from '../constants';
import { fetchRealShorts } from '../services/geminiService';
import { SparklesIcon, HeartIcon, ShareIcon } from './Icons';

interface ShortsFeedProps {
  shorts: ContentItem[];
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
}

const TOPICS = ['Gaming', 'Technology', 'Oddly Satisfying', 'Funny', 'Travel', 'Food', 'Cats', 'Parkour'];

export const ShortsFeed: React.FC<ShortsFeedProps> = ({ shorts: initialShorts, watchlist, onToggleWatchlist }) => {
  const [feed, setFeed] = useState<ContentItem[]>(initialShorts);
  const [activeId, setActiveId] = useState<string | null>(initialShorts[0]?.id || null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchedIds, setFetchedIds] = useState<Set<string>>(new Set(initialShorts.map(s => s.id)));
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Initial load boost
  useEffect(() => {
    // Sync with props if new uploads arrive
    if (initialShorts.length > feed.length) {
         setFeed(initialShorts);
    } else if (feed.length < 5) {
      loadMoreShorts();
    }
  }, [initialShorts]);

  const loadMoreShorts = async () => {
    if (isLoading) return;
    setIsLoading(true);

    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const newShorts = await fetchRealShorts(topic);
    
    // Filter duplicates
    const uniqueShorts = newShorts.filter(s => !fetchedIds.has(s.id));
    
    if (uniqueShorts.length > 0) {
      setFeed(prev => [...prev, ...uniqueShorts]);
      setFetchedIds(prev => {
        const next = new Set(prev);
        uniqueShorts.forEach(s => next.add(s.id));
        return next;
      });
    } else {
      const fallback = getRandomShorts(3);
      setFeed(prev => [...prev, ...fallback]);
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-id');
            if (id) setActiveId(id);
          }
        });
      },
      { threshold: 0.6 }
    );

    const elements = document.querySelectorAll('.short-item');
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [feed]);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    if (scrollTop + clientHeight >= scrollHeight - (clientHeight * 2)) {
        loadMoreShorts();
    }
  }, [isLoading]); 

  const handleShare = async (short: ContentItem) => {
      const link = `https://streamflix.ai/shorts/${short.id}`;
      try { await navigator.share({ title: short.title, url: link }); } catch(e){
        try { await navigator.clipboard.writeText(link); alert("Link copied!"); } catch(ex){}
      }
  };

  return (
    <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll no-scrollbar bg-black flex flex-col items-center"
        style={{ scrollBehavior: 'smooth' }}
    >
      {feed.map((short, index) => {
        const isActive = short.id === activeId;
        const inWatchlist = watchlist.includes(short.id);
        const creatorName = short.channel || (short.genres && short.genres[1] ? short.genres[1] : 'Creator');
        const likes = short.likes || '245K';
        
        return (
            <div 
                key={`${short.id}-${index}`}
                data-id={short.id}
                className="short-item snap-center w-full h-full flex-shrink-0 relative border-b border-gray-900 md:border-x md:my-0 bg-black md:max-w-[480px] overflow-hidden"
            >
                {/* Video Layer */}
                <div className="absolute inset-0 z-0 bg-gray-900">
                    {isActive ? (
                        <VideoPlayer 
                            content={short}
                            isShort={true}
                            variant="embed"
                        />
                    ) : (
                        <img 
                            src={short.thumbnailUrl} 
                            alt={short.title} 
                            className="w-full h-full object-cover opacity-60 blur-md scale-110"
                        />
                    )}
                </div>

                {/* UI Overlay */}
                <div className="absolute inset-x-0 bottom-0 z-20 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none"></div>

                <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-end p-4 pb-24 md:pb-6">
                    <div className="flex items-end justify-between pointer-events-auto">
                        
                        {/* Left Info */}
                        <div className="flex-1 mr-14 mb-2">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-400 to-red-500 p-[2px]">
                                    <img src={`https://picsum.photos/seed/${short.id}/100`} className="w-full h-full rounded-full border border-black object-cover" alt="Avatar" />
                                </div>
                                <span className="text-white font-bold text-sm shadow-black drop-shadow-lg">@{creatorName}</span>
                                <button className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/30 active:bg-white/40">
                                    Subscribe
                                </button>
                            </div>
                            
                            <h3 className="text-white font-bold text-lg leading-tight mb-2 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{short.title}</h3>
                            <p className="text-gray-100 text-sm line-clamp-2 mb-3 drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] font-medium">{short.description}</p>
                            
                            <div className="flex items-center gap-2 text-white/90 text-xs font-bold">
                                <span className="flex items-center gap-1 drop-shadow-md"><span className="animate-pulse">🎵</span> Original Sound</span>
                            </div>
                        </div>

                        {/* Right Sidebar Actions */}
                        <div className="flex flex-col gap-5 items-center absolute right-2 bottom-20 md:bottom-12">
                            
                            <button className="flex flex-col items-center gap-1 group">
                                <div className="w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-90 transition-transform border border-white/10">
                                    <HeartIcon className="w-6 h-6 text-white fill-white/20 hover:fill-red-500" />
                                </div>
                                <span className="text-[10px] font-bold text-white drop-shadow-md">{likes}</span>
                            </button>

                            <button onClick={() => onToggleWatchlist(short.id)} className="flex flex-col items-center gap-1 group">
                                <div className={`w-10 h-10 backdrop-blur-sm rounded-full flex items-center justify-center transition-all border border-white/10 active:scale-90 ${inWatchlist ? 'bg-green-500 text-white' : 'bg-black/40 text-white'}`}>
                                    {inWatchlist ? <span className="text-xl">✓</span> : <span className="text-2xl font-light">+</span>}
                                </div>
                                <span className="text-[10px] font-bold text-white drop-shadow-md">My List</span>
                            </button>

                            <button onClick={() => handleShare(short)} className="flex flex-col items-center gap-1 group">
                                <div className="w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-90 transition-transform border border-white/10">
                                    <ShareIcon className="w-5 h-5 text-white" />
                                </div>
                                <span className="text-[10px] font-bold text-white drop-shadow-md">Share</span>
                            </button>

                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-800 animate-[spin_5s_linear_infinite] mt-2 bg-gray-800">
                                <img src={short.thumbnailUrl} className="w-full h-full object-cover opacity-80" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
      })}
      
      <div className="h-32 flex items-center justify-center w-full snap-end flex-shrink-0 bg-black text-white/50 gap-2 pb-10">
         {isLoading ? (
             <>
                <SparklesIcon className="w-5 h-5 animate-spin text-purple-500" />
                <span className="text-xs uppercase tracking-widest font-bold text-purple-400">Finding Trending Shorts...</span>
             </>
         ) : (
            <span className="text-xs text-gray-700">Scroll for more</span>
         )}
      </div>
    </div>
  );
};