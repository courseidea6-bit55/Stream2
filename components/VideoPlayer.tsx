import React, { useRef, useState, useEffect } from 'react';
import { ContentItem } from '../types';
import { 
    PlayIcon, PauseIcon, SkipForwardIcon, SkipBackIcon, DownloadIcon, 
    RotateIcon, LockIcon, VolumeIcon, ShareIcon, PlusIcon, CheckIcon, HeartIcon 
} from './Icons';

// Declaration for HLS.js since it's loaded via CDN
declare global {
    interface Window {
        Hls: any;
    }
}

interface VideoPlayerProps {
  content: ContentItem;
  onClose?: () => void;
  isShort?: boolean;
  variant?: 'modal' | 'embed';
  isInWatchlist?: boolean;
  onToggleWatchlist?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
    content, 
    onClose, 
    isShort, 
    variant = 'modal',
    isInWatchlist = false,
    onToggleWatchlist 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<any>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isRotated, setIsRotated] = useState(false);
  const [isMuted, setIsMuted] = useState(isShort ? true : false); 
  const [isLiked, setIsLiked] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [hasError, setHasError] = useState(false);
  
  const controlsTimeoutRef = useRef<number | null>(null);

  // Determine Source Logic
  const isYouTube = content.sourceType === 'youtube';
  const isHLS = content.sourceType === 'stream' && content.videoUrl?.includes('.m3u8');
  const videoSrc = content.fileUrl || content.videoUrl;

  // --- YouTube Command Interface ---
  const sendYTCommand = (func: string, args: any[] = []) => {
      if (!iframeRef.current || !iframeRef.current.contentWindow) return;
      const message = JSON.stringify({
          event: 'command',
          func: func,
          args: args
      });
      iframeRef.current.contentWindow.postMessage(message, '*');
  };

  // Initialize & HLS Setup
  useEffect(() => {
    setHasError(false);

    if (variant === 'embed') {
        setIsPlaying(true);
        setShowControls(false); 
        // Force mute for autoplay policy compliance on shorts
        setIsMuted(true); 
    } else {
        resetControls();
        // Try to autoplay modal
        setIsPlaying(true);
    }

    // HLS Logic
    if (isHLS && videoRef.current && window.Hls && window.Hls.isSupported()) {
        if (hlsRef.current) hlsRef.current.destroy();
        
        const hls = new window.Hls();
        hls.loadSource(videoSrc);
        hls.attachMedia(videoRef.current);
        hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
            if (variant === 'embed' || isPlaying) {
                videoRef.current?.play().catch(() => {});
            }
        });
        hlsRef.current = hls;
    } else if (videoRef.current && videoSrc && !isYouTube) {
        // Native support (Safari) or standard MP4
        videoRef.current.src = videoSrc!;
    }

    return () => {
        if (hlsRef.current) hlsRef.current.destroy();
    };
  }, [content.id, videoSrc, variant]);

  // Sync Play/Pause
  useEffect(() => {
    if (isYouTube) {
        if (isPlaying) sendYTCommand('playVideo');
        else sendYTCommand('pauseVideo');
    } else if (videoRef.current) {
        if (isPlaying) videoRef.current.play().catch(() => {});
        else videoRef.current.pause();
    }
  }, [isPlaying, isYouTube]);

  // Sync Mute
  useEffect(() => {
      if (isYouTube) {
          if (isMuted) sendYTCommand('mute');
          else sendYTCommand('unMute');
      } else if (videoRef.current) {
          videoRef.current.muted = isMuted;
      }
  }, [isMuted, isYouTube]);

  // Simulate progress for YouTube (since we don't have full API listener here for simplicity)
  useEffect(() => {
    if (isPlaying) {
        const interval = setInterval(() => {
            if (videoRef.current) {
                const duration = videoRef.current.duration || 100;
                const current = videoRef.current.currentTime;
                setProgress((current / duration) * 100);
            } else if (isYouTube) {
                // Fake progress bar for YT since we can't read state easily without full API
                setProgress(p => (p >= 100 ? 0 : p + 0.1));
            }
        }, 1000);
        return () => clearInterval(interval);
    }
  }, [isPlaying, isYouTube]);

  const resetControls = () => {
    if (isLocked) return;
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = window.setTimeout(() => setShowControls(false), 3500);
  };

  const handleMouseMove = () => {
    if (variant === 'modal') resetControls();
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
      setIsMuted(!isMuted);
  };

  const skip = (seconds: number) => {
      if (videoRef.current) {
          videoRef.current.currentTime += seconds;
      } else if (isYouTube) {
          // YT doesn't support relative seek via postMessage easily without current time
          // We'd need to track time manually, but for now we skip this for YT
          // or we could use 'seekTo' if we knew the time.
          // This is a limitation of the "lite" postMessage approach.
      }
  };

  const handleDownload = () => {
      if (downloadState !== 'idle') return;
      setDownloadState('loading');
      
      setTimeout(() => {
          if (content.fileUrl) {
              // Real file download
              const a = document.createElement('a');
              a.href = content.fileUrl;
              a.download = `${content.title}.mp4`;
              a.click();
          } else {
              // YouTube/Stream simulated "Save Offline"
              // (Browsers block direct YT downloads from client side JS)
              console.log("Saved to offline cache (simulated)");
          }
          setDownloadState('done');
          setTimeout(() => setDownloadState('idle'), 3000);
      }, 2000);
  };

  const handleShare = async () => {
      const link = `https://streamflix.ai/watch?v=${content.id}`;
      if (navigator.share) {
          try { await navigator.share({ title: content.title, url: link }); } catch(e){}
      } else {
          try { await navigator.clipboard.writeText(link); alert("Link copied to clipboard!"); } catch(e){}
      }
  };

  // Classes
  const containerClass = variant === 'modal' 
    ? "fixed inset-0 z-50 bg-black flex items-center justify-center animate-fade-in"
    : "w-full h-full bg-black relative overflow-hidden";

  const wrapperClass = variant === 'modal'
    ? `relative transition-all duration-500 ease-in-out bg-black shadow-2xl overflow-hidden ${isRotated ? 'w-screen h-screen rotate-90 scale-100 z-[60]' : 'w-full max-w-7xl aspect-video'}`
    : "w-full h-full";

  // YouTube Params
  // enablejsapi=1 is CRITICAL for postMessage control
  const origin = window.location.origin;
  const ytSrc = `https://www.youtube.com/embed/${content.videoUrl}?autoplay=1&mute=${isShort ? 1 : 0}&controls=0&loop=${isShort ? 1 : 0}&playlist=${content.videoUrl}&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${origin}&iv_load_policy=3&fs=0`;

  return (
    <div className={containerClass} onMouseMove={handleMouseMove} onClick={variant === 'embed' ? toggleMute : undefined}>
      <div className={wrapperClass} ref={containerRef}>
        
        {/* ERROR STATE */}
        {hasError && (
             <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
                 <div className="bg-red-500/20 p-4 rounded-full mb-4">
                    <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                 </div>
                 <p className="text-xl font-bold mb-2">Video Unavailable</p>
                 <p className="text-sm text-gray-400 max-w-xs mx-auto mb-4">
                    This content may be restricted. Try watching directly on YouTube.
                 </p>
                 {isYouTube && (
                     <a 
                        href={`https://www.youtube.com/watch?v=${content.videoUrl}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-6 py-2 bg-white text-black font-bold rounded hover:bg-gray-200 transition-colors"
                     >
                        Open on YouTube
                     </a>
                 )}
                 {variant === 'modal' && (
                     <button onClick={onClose} className="mt-4 text-sm text-gray-500 hover:text-white underline">
                        Close Player
                     </button>
                 )}
             </div>
        )}

        {/* PLAYER LAYER */}
        {!hasError && isYouTube ? (
             <div className="w-full h-full relative">
                 {/* Pointer events enabled so you can interact if custom controls fail */}
                 <iframe 
                    ref={iframeRef}
                    src={ytSrc}
                    title={content.title}
                    className={`w-full h-full absolute inset-0 ${isShort ? 'scale-[1.7] md:scale-[1.35]' : 'scale-100'}`} 
                    // Shorts need pointer-events-none for scroll snapping, Modals need pointer-events-auto for fallback
                    style={{ pointerEvents: variant === 'embed' ? 'none' : 'auto' }}
                    frameBorder="0"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    onError={() => setHasError(true)}
                ></iframe>
            </div>
        ) : !hasError && (
            <video 
                ref={videoRef}
                className={`w-full h-full ${isShort ? 'object-cover' : 'object-contain'}`}
                autoPlay
                loop={isShort}
                muted={isMuted}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => setHasError(true)}
                playsInline
            />
        )}

        {/* UNMUTE OVERLAY FOR SHORTS */}
        {variant === 'embed' && isMuted && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 animate-pulse">
                     <VolumeIcon className="w-5 h-5 text-white" />
                     <span className="text-white text-xs font-bold">Tap to Unmute</span>
                </div>
            </div>
        )}

        {/* ---------------- OVERLAY CONTROLS (Modal Only) ---------------- */}
        {variant === 'modal' && !hasError && (
            <div className={`absolute inset-0 z-10 flex flex-col justify-between transition-opacity duration-300 ${showControls ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                
                {/* TOP BAR */}
                <div className="bg-gradient-to-b from-black/80 to-transparent p-6 flex items-center justify-between pointer-events-auto">
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div className="text-center hidden md:block">
                        <h2 className="text-white font-bold text-lg">{content.title}</h2>
                        {content.channel && <p className="text-xs text-gray-400">{content.channel}</p>}
                    </div>
                    <div className="w-8"></div>
                </div>

                {/* CENTER GESTURES */}
                {!isLocked && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center gap-12 pointer-events-auto">
                        {!isYouTube && (
                            <button onClick={() => skip(-10)} className="text-white/80 hover:text-white">
                                <SkipBackIcon className="w-10 h-10 md:w-16 md:h-16" />
                            </button>
                        )}
                        
                        <button onClick={togglePlay} className="text-white bg-white/20 p-4 md:p-6 rounded-full backdrop-blur-sm hover:bg-white/30 hover:scale-105 transition-all">
                            {isPlaying ? <PauseIcon className="w-12 h-12 md:w-20 md:h-20 fill-white" /> : <PlayIcon className="w-12 h-12 md:w-20 md:h-20 fill-white ml-2" />}
                        </button>
                        
                        {!isYouTube && (
                            <button onClick={() => skip(10)} className="text-white/80 hover:text-white">
                                <SkipForwardIcon className="w-10 h-10 md:w-16 md:h-16" />
                            </button>
                        )}
                    </div>
                )}

                {/* BOTTOM CONTROLS */}
                <div className="bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pb-10 pointer-events-auto">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="flex-1 h-1.5 bg-gray-600 rounded-full relative cursor-pointer" onClick={(e) => {
                             if (!videoRef.current) return;
                             const rect = e.currentTarget.getBoundingClientRect();
                             const pos = (e.clientX - rect.left) / rect.width;
                             videoRef.current.currentTime = pos * (videoRef.current.duration || 0);
                        }}>
                            <div className="absolute top-0 left-0 h-full bg-netflix-red rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                        <span className="text-xs text-gray-300">{content.duration}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <button onClick={() => setIsLocked(!isLocked)} className={`flex flex-col items-center gap-1 ${isLocked ? 'text-red-500' : 'text-white'}`}>
                                <LockIcon className="w-6 h-6" />
                            </button>
                            <button onClick={toggleMute} className="flex flex-col items-center gap-1 text-white">
                                {isMuted ? (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                                    </svg>
                                ) : (
                                    <VolumeIcon className="w-6 h-6" />
                                )}
                            </button>
                             <button onClick={handleDownload} className="flex flex-col items-center gap-1 text-white">
                                {downloadState === 'loading' ? (
                                    <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                                ) : downloadState === 'done' ? (
                                    <CheckIcon className="w-6 h-6 text-green-500" />
                                ) : (
                                    <DownloadIcon className="w-6 h-6" />
                                )}
                            </button>
                        </div>

                        <div className="flex items-center gap-6">
                             {onToggleWatchlist && (
                                <button onClick={onToggleWatchlist} className="flex flex-col items-center gap-1 text-white">
                                    {isInWatchlist ? <CheckIcon className="w-6 h-6 text-green-500" /> : <PlusIcon className="w-6 h-6" />}
                                </button>
                             )}
                             <button onClick={() => setIsLiked(!isLiked)} className="flex flex-col items-center gap-1 text-white">
                                 <HeartIcon className="w-6 h-6" filled={isLiked} />
                             </button>
                             <button onClick={handleShare} className="flex flex-col items-center gap-1 text-white">
                                 <ShareIcon className="w-6 h-6" />
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};