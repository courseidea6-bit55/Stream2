import React from 'react';

export type Category = 'Trending' | 'New Releases' | 'Action' | 'Comedy' | 'Sci-Fi' | 'Drama' | 'Trailers';

export type ContentSource = 'youtube' | 'file' | 'stream';

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  
  // Video Source logic
  sourceType: ContentSource;
  videoUrl?: string; // YouTube ID or Stream URL (HLS/MP4)
  fileUrl?: string; // Blob URL for uploaded files
  
  rating: number;
  year: number;
  duration: string;
  genres: string[];
  type: 'movie' | 'series' | 'trailer';
  isTrending?: boolean;
  
  // Real Engagement Details
  channel?: string;
  views?: string;
  likes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isKid: boolean;
}

export interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}