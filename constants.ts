import { ContentItem, UserProfile } from './types';

export const ADMIN_EMAIL = 'courseidea6@gmail.com';

export const ADMIN_USER: UserProfile = {
  id: 'admin_1',
  name: 'CourseIdea Admin',
  email: ADMIN_EMAIL,
  avatar: 'https://occ-0-2794-2219.1.nflxso.net/dnm/api/v6/K6hjPJd6cR6FpVELC5Pd6ovmTQu/AAAABfnxXvA8x6R6Fq9M9Q.png?r=fcd',
  isKid: false
};

export const GUEST_USER: UserProfile = {
  id: 'guest_1',
  name: 'Guest User',
  email: 'guest@example.com',
  avatar: 'https://occ-0-2794-2219.1.nflxso.net/dnm/api/v6/K6hjPJd6cR6FpVELC5Pd6ovmTQu/AAAABDiTHw.png?r=1d4',
  isKid: false
};

// High-quality static imagery to match Netflix aesthetic
export const INITIAL_CONTENT: ContentItem[] = [
  {
    id: 'm1',
    title: 'Interstellar',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/gEU2QniL6E77NI6lCU6MxlNBvIx.jpg',
    videoUrl: 'zSWdZVtXT7E',
    rating: 4.9,
    year: 2014,
    duration: '2h 49m',
    genres: ['Sci-Fi', 'Adventure'],
    type: 'movie',
    isTrending: true,
    sourceType: 'youtube',
    channel: 'Warner Bros',
    views: '24M',
    likes: '1.2M'
  },
  {
    id: 'm2',
    title: 'Stranger Things',
    description: 'When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/9kp997hE2e106c52n56J2vjZ6Vv.jpg',
    videoUrl: 'b9EkMc79ZSU',
    rating: 4.8,
    year: 2016,
    duration: '4 Seasons',
    genres: ['Sci-Fi', 'Horror'],
    type: 'series',
    isTrending: true,
    sourceType: 'youtube',
    channel: 'Netflix',
    views: '15M',
    likes: '900K'
  },
  {
    id: 'm3',
    title: 'The Dark Knight',
    description: 'Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5woD.jpg',
    videoUrl: 'EXeTwQWrcwY',
    rating: 5.0,
    year: 2008,
    duration: '2h 32m',
    genres: ['Action', 'Crime'],
    type: 'movie',
    isTrending: true,
    sourceType: 'youtube',
    channel: 'WB Pictures',
    views: '50M',
    likes: '2.5M'
  },
  {
    id: 'm4',
    title: 'Dune: Part Two',
    description: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    videoUrl: 'Way9Dexny3w',
    rating: 4.9,
    year: 2024,
    duration: '2h 46m',
    genres: ['Sci-Fi', 'Action'],
    type: 'movie',
    isTrending: true,
    sourceType: 'youtube',
    channel: 'Warner Bros',
    views: '100M',
    likes: '5M'
  },
  {
    id: 'm5',
    title: 'Cyberpunk: Edgerunners',
    description: 'A street kid tries to survive in a technology and body modification-obsessed city of the future.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/s1yL0d592j1h5t1t5e5l5j5l5j5.jpg', // Placeholder fallback if fails
    videoUrl: 'JtqIas3bYhg',
    rating: 4.9,
    year: 2022,
    duration: '1 Season',
    genres: ['Anime', 'Sci-Fi'],
    type: 'series',
    isTrending: false,
    sourceType: 'youtube',
    channel: 'Netflix',
    views: '15M',
    likes: '900K'
  },
  {
    id: 'm6',
    title: 'Inception',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task.',
    thumbnailUrl: 'https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    videoUrl: 'YoHD9XEInc0',
    rating: 4.8,
    year: 2010,
    duration: '2h 28m',
    genres: ['Action', 'Sci-Fi'],
    type: 'movie',
    isTrending: false,
    sourceType: 'youtube',
    channel: 'Warner Bros',
    views: '40M',
    likes: '2M'
  }
];

export const getRandomShorts = (count: number): ContentItem[] => [];
