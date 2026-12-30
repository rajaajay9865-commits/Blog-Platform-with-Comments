export interface User {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
  role: 'author' | 'editor';
  createdAt: string;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorId: string;
  authorName: string;
  authorBio: string;
  authorAvatar: string;
  readTimeMinutes: number;
  likes: string[];
  comments: CommentItem[];
  isArchivedSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OverviewStats {
  totalPosts: number;
  totalAuthors: number;
  totalCategories: number;
  totalLikes: number;
  uploadedImages: number;
  storageMode: 'mongodb' | 'local-document-store';
  categories: string[];
}

export const DEFAULT_CATEGORIES = [
  'Tutorial',
  'Engineering',
  'Botany',
  'Architecture',
  'Design',
] as const;

export function formatEditorialDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
