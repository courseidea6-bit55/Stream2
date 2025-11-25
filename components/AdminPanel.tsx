import React, { useState, useRef } from 'react';
import { generateMetadata } from '../services/geminiService';
import { ContentItem, ContentSource } from '../types';
import { SparklesIcon, UploadIcon } from './Icons';

interface AdminPanelProps {
  onAddContent: (item: ContentItem) => void;
}

const extractYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : url;
};

// Generates fake engagement numbers for realism
const generateFakeStats = () => {
    const views = Math.floor(Math.random() * 50) + 1; // 1-50
    const suffix = Math.random() > 0.5 ? 'M' : 'K';
    const likes = Math.floor(Math.random() * 900) + 10;
    return {
        views: `${views}.${Math.floor(Math.random() * 9)}${suffix}`,
        likes: `${likes}K`
    };
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ onAddContent }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ContentSource>('youtube');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<ContentItem>>({
    title: '',
    description: '',
    type: 'movie',
    rating: 0,
    year: new Date().getFullYear(),
    genres: [],
    thumbnailUrl: 'https://picsum.photos/seed/new/800/450',
    videoUrl: '',
    sourceType: 'youtube',
    channel: 'StreamFlix Originals'
  });

  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const handleGenerateAI = async () => {
    if (!formData.title) return alert("Please enter a title first");
    
    setLoading(true);
    const meta = await generateMetadata(formData.title!, formData.type as any);
    setLoading(false);

    if (meta) {
      setFormData(prev => ({
        ...prev,
        description: meta.description,
        year: meta.year,
        rating: meta.rating,
        genres: meta.genres,
        duration: meta.duration
      }));
    } else {
        alert("Failed to generate metadata. Check API Key.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'video' | 'thumb') => {
      const file = e.target.files?.[0];
      if (!file) return;

      const objectUrl = URL.createObjectURL(file);

      if (field === 'video') {
          setFormData(prev => ({ ...prev, fileUrl: objectUrl, videoUrl: objectUrl }));
          setUploadedFileName(file.name);
      } else {
          setFormData(prev => ({ ...prev, thumbnailUrl: objectUrl }));
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;

    let finalVideoUrl = formData.videoUrl;
    if (activeTab === 'youtube' && finalVideoUrl) {
        finalVideoUrl = extractYoutubeId(finalVideoUrl);
    }

    const stats = generateFakeStats();

    const newItem: ContentItem = {
      id: Date.now().toString(),
      title: formData.title!,
      description: formData.description!,
      type: formData.type as any,
      rating: formData.rating || 4.5,
      year: formData.year || 2024,
      genres: formData.genres || ['New'],
      thumbnailUrl: formData.thumbnailUrl!,
      videoUrl: finalVideoUrl,
      fileUrl: formData.fileUrl,
      duration: (formData as any).duration || '2h',
      isTrending: true, // Auto-trend new uploads
      sourceType: activeTab,
      channel: formData.channel || 'StreamFlix Admin',
      views: stats.views,
      likes: stats.likes
    };

    onAddContent(newItem);
    alert("Content Published Successfully!");
    
    setFormData({
        title: '',
        description: '',
        type: 'movie',
        rating: 0,
        year: new Date().getFullYear(),
        genres: [],
        thumbnailUrl: 'https://picsum.photos/seed/new/800/450',
        videoUrl: '',
        sourceType: 'youtube',
        channel: 'StreamFlix Originals'
    });
    setUploadedFileName(null);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto pt-24 pb-20">
      <div className="bg-[#181818] border border-gray-800 p-8 rounded-xl shadow-2xl">
        <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <span className="bg-netflix-red w-2 h-8 rounded-full"></span>
            <span>Admin Studio</span>
            <span className="text-gray-500 text-base font-normal ml-auto bg-gray-900 px-3 py-1 rounded border border-gray-700">v3.0 Live</span>
        </h2>

        {/* Source Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-700 pb-4 overflow-x-auto no-scrollbar">
             <button 
                onClick={() => setActiveTab('file')}
                className={`px-4 py-2 rounded font-medium transition-colors whitespace-nowrap ${activeTab === 'file' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
             >
                Upload File (MP4/WebM)
             </button>
             <button 
                onClick={() => setActiveTab('youtube')}
                className={`px-4 py-2 rounded font-medium transition-colors whitespace-nowrap ${activeTab === 'youtube' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
             >
                YouTube Import
             </button>
             <button 
                onClick={() => setActiveTab('stream')}
                className={`px-4 py-2 rounded font-medium transition-colors whitespace-nowrap ${activeTab === 'stream' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
             >
                Mux / HLS Stream URL
             </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left Col: Media & Source */}
            <div className="space-y-6">
                
                {/* Dynamic Source Input */}
                <div className="bg-black/30 p-4 rounded-lg border border-gray-700">
                    <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">
                        {activeTab === 'youtube' ? 'YouTube URL' : activeTab === 'file' ? 'Select Video File' : 'HLS Stream URL (.m3u8)'}
                    </label>
                    
                    {activeTab === 'youtube' && (
                        <div>
                             <input 
                                type="text" 
                                value={formData.videoUrl}
                                onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                                className="w-full bg-black border border-gray-600 rounded p-3 focus:border-red-500 outline-none text-white"
                                placeholder="Paste YouTube link..."
                            />
                        </div>
                    )}

                    {activeTab === 'stream' && (
                        <div>
                             <input 
                                type="text" 
                                value={formData.videoUrl}
                                onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                                className="w-full bg-black border border-gray-600 rounded p-3 focus:border-purple-500 outline-none text-white"
                                placeholder="https://stream.mux.com/..."
                            />
                            <p className="text-xs text-gray-500 mt-2">Supports HLS adaptive streaming.</p>
                        </div>
                    )}

                    {activeTab === 'file' && (
                        <div className="flex flex-col gap-2">
                             <input 
                                type="file" 
                                ref={fileInputRef}
                                accept="video/*"
                                onChange={(e) => handleFileChange(e, 'video')}
                                className="hidden"
                            />
                            <button 
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full border-2 border-dashed border-gray-600 rounded-lg p-8 flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-500/10 transition-all group"
                            >
                                <UploadIcon className="w-10 h-10 text-gray-400 group-hover:text-blue-400 mb-2" />
                                <span className="text-gray-400 group-hover:text-white font-medium">
                                    {uploadedFileName ? 'Change Video' : 'Click to Upload Video'}
                                </span>
                            </button>
                            {uploadedFileName && (
                                <p className="text-green-400 text-sm flex items-center gap-2 mt-2 font-mono bg-green-900/20 p-2 rounded">
                                    ✓ Ready: {uploadedFileName}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Content Type Selector */}
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Content Format</label>
                    <div className="grid grid-cols-3 gap-2">
                        {['movie', 'series', 'trailer'].map(t => (
                            <button
                                type="button"
                                key={t}
                                onClick={() => setFormData({...formData, type: t as any})}
                                className={`p-2 rounded border text-sm capitalize ${formData.type === t ? 'bg-white text-black border-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Thumbnail Upload */}
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Thumbnail Image</label>
                     <input 
                        type="file" 
                        ref={thumbInputRef}
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'thumb')}
                        className="hidden"
                    />
                    <div className="flex gap-4">
                        <div className="w-32 h-20 bg-gray-800 rounded border border-gray-700 overflow-hidden relative">
                             <img src={formData.thumbnailUrl} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        <button 
                            type="button"
                            onClick={() => thumbInputRef.current?.click()}
                            className="px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 text-sm h-10 self-center"
                        >
                            Upload Custom Thumb
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Col: Metadata & AI */}
            <div className="space-y-6">
                 <div>
                    <label className="block text-sm text-gray-400 mb-2">Title</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            className="flex-1 bg-black border border-gray-700 rounded p-3 focus:border-white outline-none"
                            placeholder="e.g. Inception"
                        />
                        <button 
                            type="button"
                            onClick={handleGenerateAI}
                            disabled={loading}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded flex items-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-purple-900/20 whitespace-nowrap"
                        >
                            {loading ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div> : <SparklesIcon className="w-5 h-5" />}
                            AI Auto-Fill
                        </button>
                    </div>
                </div>

                 <div>
                    <label className="block text-sm text-gray-400 mb-2">Creator / Channel Name</label>
                    <input 
                        type="text" 
                        value={formData.channel}
                        onChange={(e) => setFormData({...formData, channel: e.target.value})}
                        className="w-full bg-black border border-gray-700 rounded p-3 focus:border-white outline-none"
                        placeholder="e.g. StreamFlix Originals"
                    />
                </div>

                 <div>
                    <label className="block text-sm text-gray-400 mb-2">Description</label>
                    <textarea 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full h-24 bg-black border border-gray-700 rounded p-3 focus:border-white outline-none resize-none leading-relaxed"
                        placeholder="Synopsis..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm text-gray-400 mb-2">Release Year</label>
                        <input 
                            type="number" 
                            value={formData.year}
                            onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                            className="w-full bg-black border border-gray-700 rounded p-3 focus:border-white outline-none"
                        />
                     </div>
                     <div>
                        <label className="block text-sm text-gray-400 mb-2">Rating</label>
                        <input 
                            type="number" 
                            step="0.1"
                            max="5"
                            value={formData.rating}
                            onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value)})}
                            className="w-full bg-black border border-gray-700 rounded p-3 focus:border-white outline-none"
                        />
                     </div>
                </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 mt-8">
            <button type="submit" className="w-full bg-netflix-red text-white py-4 rounded text-lg font-bold hover:bg-red-700 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-red-900/20 uppercase tracking-widest">
                Publish Content Live
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};