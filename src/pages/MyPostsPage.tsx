import { useEffect, useState } from 'react';
import { FiEdit2, FiEye, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { extractErrorMessage, postsApi } from '../api/client';
import SafeImage from '../components/SafeImage';
import { formatEditorialDate, type Post } from '../types';

export default function MyPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    postsApi
      .list({ mine: true, sort: 'newest' })
      .then((items) => {
        if (active) setPosts(items);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Could not load your stories.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalLikes = posts.reduce((sum, p) => sum + p.likes.length, 0);
  const totalComments = posts.reduce((sum, p) => sum + p.comments.length, 0);

  const handleDelete = async (postId: string) => {
    setDeletingId(postId);
    setError('');
    try {
      await postsApi.remove(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setConfirmId(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not delete essay.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-mendel-soft min-h-[calc(100vh-4rem)] py-12">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11241A]">
              My Stories
            </h1>
            <p className="text-sm text-[#4A6355] mt-1.5">
              Edit, preview, or remove essays published under your author account.
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors whitespace-nowrap"
          >
            <FiPlus className="w-4 h-4" aria-hidden="true" />
            New essay
          </Link>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-10">
          <div className="bg-white border border-[#D3E3D7] rounded-2xl p-5 sm:p-6">
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
              {posts.length}
            </p>
            <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Published essays</p>
          </div>
          <div className="bg-white border border-[#D3E3D7] rounded-2xl p-5 sm:p-6">
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
              {totalLikes}
            </p>
            <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Total likes</p>
          </div>
          <div className="bg-white border border-[#D3E3D7] rounded-2xl p-5 sm:p-6">
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
              {totalComments}
            </p>
            <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Reader comments</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#D3E3D7] rounded-2xl p-12 text-center text-sm text-[#4A6355]">
            Loading your published stories…
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white border border-[#D3E3D7] rounded-2xl py-16 px-6 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#11241A]">
              You haven&apos;t published yet
            </h2>
            <p className="text-sm text-[#4A6355] mt-2 max-w-md mx-auto">
              Start your first essay and optionally upload a cover image through the server-side
              Multer uploader.
            </p>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
            >
              <FiPlus className="w-4 h-4" aria-hidden="true" />
              Write your first essay
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-[#D3E3D7] rounded-2xl divide-y divide-[#E6F0E8] overflow-hidden">
            {posts.map((post) => (
              <div
                key={post.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5"
              >
                <Link
                  to={`/post/${post.id}`}
                  className="w-full sm:w-32 aspect-[4/3] rounded-xl overflow-hidden bg-[#EAF3EC] shrink-0 block"
                >
                  <SafeImage
                    src={post.coverImage}
                    alt={post.title}
                    fallbackLabel={post.category}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#647C6E] mb-1.5">
                    <span className="font-medium text-[#15613B]">{post.category}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{formatEditorialDate(post.createdAt)}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="tabular-nums">{post.likes.length} likes</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="tabular-nums">{post.comments.length} comments</span>
                  </div>
                  <Link
                    to={`/post/${post.id}`}
                    className="font-display text-xl font-semibold text-[#11241A] hover:text-[#15613B] transition-colors line-clamp-1"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-[#4A6355] mt-1 line-clamp-1">{post.excerpt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/post/${post.id}`}
                    aria-label={`View ${post.title}`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D3E3D7] text-[#4A6355] hover:bg-[#EFF6F0] hover:text-[#11241A] transition-colors"
                  >
                    <FiEye className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/edit/${post.id}`}
                    aria-label={`Edit ${post.title}`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D3E3D7] text-[#4A6355] hover:bg-[#EFF6F0] hover:text-[#15613B] transition-colors"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </Link>
                  {confirmId === post.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id)}
                        disabled={deletingId === post.id}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#9B2C2C] rounded-lg hover:bg-[#7B2020]"
                      >
                        {deletingId === post.id ? 'Removing…' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="text-xs font-medium text-[#4A6355]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(post.id)}
                      aria-label={`Delete ${post.title}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5C6C3] text-[#8C2D23] hover:bg-[#FDF3F2] transition-colors"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
