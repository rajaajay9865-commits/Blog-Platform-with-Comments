import { useEffect, useState, type FormEvent } from 'react';
import {
  FiArrowLeft,
  FiEdit2,
  FiHeart,
  FiMessageSquare,
  FiTrash2,
} from 'react-icons/fi';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage, postsApi } from '../api/client';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { formatEditorialDate, type Post } from '../types';

function renderSafeArticleBlocks(content: string) {
  const blocks = content.split(/\n\n+/);
  return blocks.map((rawBlock, idx) => {
    const block = rawBlock.trim();
    if (!block) return null;

    if (block.startsWith('## ')) {
      return (
        <h2
          key={idx}
          className="font-display text-2xl sm:text-[26px] font-semibold text-[#11241A] mt-10 mb-4 leading-snug"
        >
          {block.slice(3).trim()}
        </h2>
      );
    }

    if (block.startsWith('### ')) {
      return (
        <h3
          key={idx}
          className="font-display text-xl font-semibold text-[#11241A] mt-8 mb-3 leading-snug"
        >
          {block.slice(4).trim()}
        </h3>
      );
    }

    const lines = block.split('\n');
    return (
      <p key={idx} className="text-[16px] sm:text-[17px] text-[#22382C] leading-[1.78] mb-5">
        {lines.map((line, lineIdx) => (
          <span key={lineIdx}>
            {line}
            {lineIdx < lines.length - 1 && <br />}
          </span>
        ))}
      </p>
    );
  });
}

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');
    postsApi
      .get(id)
      .then((item) => {
        if (active) setPost(item);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Essay not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const isOwner = Boolean(user && post && user.id === post.authorId);
  const hasLiked = Boolean(user && post && post.likes.includes(user.id));

  const handleToggleLike = async () => {
    if (!post) return;
    if (!user) {
      navigate('/login', { state: { from: `/post/${post.id}` } });
      return;
    }
    setLikeBusy(true);
    setActionError('');
    try {
      const updated = await postsApi.toggleLike(post.id);
      setPost(updated);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Could not update like.'));
    } finally {
      setLikeBusy(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    setDeleting(true);
    setActionError('');
    try {
      await postsApi.remove(post.id);
      navigate('/my-posts');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Could not delete essay.'));
      setDeleting(false);
    }
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!user) {
      navigate('/login', { state: { from: `/post/${post.id}` } });
      return;
    }
    if (commentText.trim().length < 2) {
      setActionError('Please enter at least 2 characters for your comment.');
      return;
    }
    setCommentBusy(true);
    setActionError('');
    try {
      const updated = await postsApi.addComment(post.id, commentText.trim());
      setPost(updated);
      setCommentText('');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Could not submit comment.'));
    } finally {
      setCommentBusy(false);
    }
  };

  const handleRemoveComment = async (commentId: string) => {
    if (!post) return;
    setActionError('');
    try {
      const updated = await postsApi.removeComment(post.id, commentId);
      setPost(updated);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Could not remove comment.'));
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 text-center text-sm text-[#4A6355]">
        Loading essay…
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#11241A]">Essay unavailable</h1>
        <p className="text-sm text-[#4A6355] mt-3">{error || 'This essay may have been removed.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-6 px-4 py-2 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to journal
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white">
      <div className="bg-mendel-hero border-b border-[#D3E3D7]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-12">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A6355] hover:text-[#15613B] transition-colors mb-8"
          >
            <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
            All essays
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-sm text-[#647C6E] mb-4">
            <span className="font-medium text-[#15613B]">{post.category}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{formatEditorialDate(post.createdAt)}</span>
            <span aria-hidden="true">&middot;</span>
            <span className="tabular-nums">{post.readTimeMinutes} min read</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#11241A] leading-[1.1] tracking-tight">
            {post.title}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#4A6355] leading-relaxed max-w-2xl">
            {post.excerpt}
          </p>

          <div className="mt-8 pt-6 border-t border-[#D3E3D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#11241A]">{post.authorName}</p>
              {post.authorBio && (
                <p className="text-xs text-[#4A6355] mt-0.5 max-w-md">{post.authorBio}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleLike}
                disabled={likeBusy}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors tabular-nums ${
                  hasLiked
                    ? 'bg-[#15613B] text-white border-[#15613B]'
                    : 'bg-white text-[#11241A] border-[#C6DACA] hover:bg-[#EFF6F0]'
                }`}
              >
                <FiHeart className={`w-4 h-4 ${hasLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                {post.likes.length} {post.likes.length === 1 ? 'Like' : 'Likes'}
              </button>

              {isOwner && (
                <>
                  <Link
                    to={`/edit/${post.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#11241A] bg-white border border-[#C6DACA] rounded-lg hover:bg-[#EFF6F0] transition-colors"
                  >
                    <FiEdit2 className="w-4 h-4" aria-hidden="true" />
                    Edit
                  </Link>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#8C2D23] bg-white border border-[#E5C6C3] rounded-lg hover:bg-[#FDF3F2] transition-colors"
                    >
                      <FiTrash2 className="w-4 h-4" aria-hidden="true" />
                      Delete
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDeletePost}
                        disabled={deleting}
                        className="px-3.5 py-2 text-sm font-medium text-white bg-[#9B2C2C] rounded-lg hover:bg-[#7B2020] transition-colors"
                      >
                        {deleting ? 'Deleting…' : 'Confirm delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-2 text-sm font-medium text-[#4A6355] hover:text-[#11241A]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cover Image */}
      {post.coverImage && (
        <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10">
          <div className="rounded-2xl overflow-hidden border border-[#D3E3D7] bg-[#EAF3EC] aspect-[16/9]">
            <SafeImage
              src={post.coverImage}
              alt={post.title}
              fallbackLabel={post.category}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Article Prose */}
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-12">
        {actionError && (
          <div className="mb-6 p-4 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E]">
            {actionError}
          </div>
        )}

        <div>{renderSafeArticleBlocks(post.content)}</div>

        {/* Reader Discussion / Comments */}
        <section className="mt-16 pt-10 border-t border-[#D3E3D7]">
          <div className="flex items-center gap-2 mb-6">
            <FiMessageSquare className="w-5 h-5 text-[#15613B]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#11241A]">
              Discussion ({post.comments.length})
            </h2>
          </div>

          {user ? (
            <form onSubmit={handleAddComment} className="mb-8 space-y-3">
              <label htmlFor="comment-box" className="block text-sm font-medium text-[#11241A]">
                Share a response as {user.name}
              </label>
              <textarea
                id="comment-box"
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a thoughtful note or question…"
                maxLength={1000}
                className="w-full px-4 py-3 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#6B8275] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={commentBusy}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] disabled:opacity-60 transition-colors"
                >
                  {commentBusy ? 'Posting…' : 'Post comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-5 bg-[#F2F7F3] border border-[#D3E3D7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#4A6355]">
                Sign in to appreciate this essay and join the discussion.
              </p>
              <Link
                to="/login"
                state={{ from: `/post/${post.id}` }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors text-center whitespace-nowrap"
              >
                Sign in
              </Link>
            </div>
          )}

          {post.comments.length === 0 ? (
            <p className="text-sm text-[#647C6E]">
              No responses yet. Start the conversation above.
            </p>
          ) : (
            <div className="divide-y divide-[#E6F0E8]">
              {post.comments.map((comment) => {
                const canDelete = Boolean(
                  user && (user.id === comment.authorId || user.id === post.authorId)
                );
                return (
                  <div key={comment.id} className="py-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-[#647C6E]">
                        <span className="text-sm font-semibold text-[#11241A]">
                          {comment.authorName}
                        </span>
                        <span aria-hidden="true">&middot;</span>
                        <span>{formatEditorialDate(comment.createdAt)}</span>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleRemoveComment(comment.id)}
                          className="text-xs font-medium text-[#647C6E] hover:text-[#8C2D23] transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#2A4234] leading-relaxed">{comment.text}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
