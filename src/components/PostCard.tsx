import { FiHeart, FiMessageSquare } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { formatEditorialDate, type Post } from '../types';
import SafeImage from './SafeImage';

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export default function PostCard({ post, featured = false }: PostCardProps) {
  if (featured) {
    return (
      <article className="group grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white border border-[#D3E3D7] rounded-2xl overflow-hidden transition-colors hover:border-[#B4CCB9]">
        <Link
          to={`/post/${post.id}`}
          className="lg:col-span-7 overflow-hidden bg-[#EAF3EC] block aspect-[4/3] lg:aspect-auto lg:h-full"
        >
          <SafeImage
            src={post.coverImage}
            alt={post.title}
            fallbackLabel={post.category}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#647C6E] mb-4">
              <span className="font-medium text-[#15613B]">{post.category}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{formatEditorialDate(post.createdAt)}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="tabular-nums">{post.readTimeMinutes} min read</span>
            </div>
            <Link to={`/post/${post.id}`} className="block">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] leading-tight group-hover:text-[#15613B] transition-colors">
                {post.title}
              </h2>
            </Link>
            <p className="mt-4 text-sm sm:text-base text-[#4A6355] leading-relaxed line-clamp-3">
              {post.excerpt}
            </p>
          </div>
          <div className="mt-8 pt-5 border-t border-[#E6F0E8] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#11241A] truncate">{post.authorName}</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#647C6E] tabular-nums shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <FiHeart className="w-3.5 h-3.5" aria-hidden="true" />
                {post.likes.length}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiMessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                {post.comments.length}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-white border border-[#D3E3D7] rounded-2xl overflow-hidden transition-colors hover:border-[#B4CCB9] h-full">
      <Link to={`/post/${post.id}`} className="block overflow-hidden aspect-[4/3] bg-[#EAF3EC]">
        <SafeImage
          src={post.coverImage}
          alt={post.title}
          fallbackLabel={post.category}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647C6E] mb-3">
            <span className="font-medium text-[#15613B]">{post.category}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{formatEditorialDate(post.createdAt)}</span>
            <span aria-hidden="true">&middot;</span>
            <span className="tabular-nums">{post.readTimeMinutes} min read</span>
          </div>
          <Link to={`/post/${post.id}`} className="block">
            <h3 className="font-display text-xl font-semibold text-[#11241A] leading-snug group-hover:text-[#15613B] transition-colors">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2.5 text-sm text-[#4A6355] leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
        </div>
        <div className="mt-6 pt-4 border-t border-[#E6F0E8] flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#11241A] truncate">{post.authorName}</span>
          <div className="flex items-center gap-3.5 text-xs text-[#647C6E] tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1">
              <FiHeart className="w-3.5 h-3.5" aria-hidden="true" />
              {post.likes.length}
            </span>
            <span className="inline-flex items-center gap-1">
              <FiMessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              {post.comments.length}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
