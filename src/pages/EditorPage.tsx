import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { FiArrowLeft, FiImage, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage, postsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CATEGORIES } from '../types';

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');

  const [existingCover, setExistingCover] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeCover, setRemoveCover] = useState(false);

  const [loadingPost, setLoadingPost] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing || !id) return;
    let active = true;
    setLoadingPost(true);
    setError('');
    postsApi
      .get(id)
      .then((post) => {
        if (!active) return;
        if (user && post.authorId !== user.id) {
          setError('You can only edit essays that you authored.');
          return;
        }
        setTitle(post.title);
        setCategory(post.category);
        setExcerpt(post.excerpt);
        setContent(post.content);
        setExistingCover(post.coverImage);
        setPreviewUrl(post.coverImage);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Could not load essay for editing.'));
      })
      .finally(() => {
        if (active) setLoadingPost(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing, user]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPEG, PNG, WebP, or GIF image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    setError('');
    setSelectedFile(file);
    setRemoveCover(false);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearCoverImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    if (existingCover) {
      setRemoveCover(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) {
      setError('Please enter a title of at least 3 characters.');
      return;
    }
    if (content.trim().length < 20) {
      setError('Please write at least 20 characters of article content.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('excerpt', excerpt.trim());
    formData.append('content', content.trim());
    if (selectedFile) {
      formData.append('image', selectedFile);
    } else if (removeCover) {
      formData.append('removeCover', 'true');
    }

    setSaving(true);
    try {
      const saved = isEditing && id
        ? await postsApi.update(id, formData)
        : await postsApi.create(formData);
      navigate(`/post/${saved.id}`);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save essay.'));
      setSaving(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-24 text-center text-sm text-[#4A6355]">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="bg-mendel-soft min-h-[calc(100vh-4rem)] py-12">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to={isEditing && id ? `/post/${id}` : '/my-posts'}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A6355] hover:text-[#15613B] transition-colors mb-2"
            >
              <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
              {isEditing ? 'Back to essay' : 'Back to my stories'}
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11241A]">
              {isEditing ? 'Edit Essay' : 'Write a New Essay'}
            </h1>
          </div>

          <div className="text-xs text-[#4A6355] tabular-nums">
            {wordCount} words &middot; ~{readTime} min read
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main writing column */}
          <div className="lg:col-span-8 bg-white border border-[#D3E3D7] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <label htmlFor="post-title" className="block text-sm font-medium text-[#11241A] mb-2">
                Title
              </label>
              <input
                id="post-title"
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="A clear, descriptive headline for your essay"
                className="w-full px-4 py-3 text-lg font-display bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="post-excerpt" className="block text-sm font-medium text-[#11241A] mb-2">
                Summary (optional)
              </label>
              <input
                id="post-excerpt"
                type="text"
                maxLength={320}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="One crisp sentence shown on journal cards"
                className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="post-content" className="block text-sm font-medium text-[#11241A]">
                  Article Body
                </label>
                <span className="text-xs text-[#647C6E]">
                  Start a line with &ldquo;## &rdquo; for section headings
                </span>
              </div>
              <textarea
                id="post-content"
                required
                rows={16}
                maxLength={30000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`## Opening thought\n\nWrite your essay in plain paragraphs separated by blank lines…`}
                className="w-full px-4 py-3.5 text-sm leading-relaxed bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors resize-y"
              />
            </div>
          </div>

          {/* Right sidebar: Topic + Multer image upload + Publish */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#D3E3D7] rounded-2xl p-6 space-y-5">
              <div>
                <label htmlFor="post-category" className="block text-sm font-medium text-[#11241A] mb-2">
                  Topic
                </label>
                <select
                  id="post-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-sm font-medium text-[#11241A] mb-2">Cover Image</p>
                <p className="text-xs text-[#647C6E] mb-3">
                  Uploaded directly to the Express server with Multer (JPEG, PNG, WebP, or GIF, up to 5 MB).
                </p>

                {previewUrl ? (
                  <div className="space-y-3">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#D3E3D7] bg-[#EAF3EC]">
                      <img
                        src={previewUrl}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15613B] hover:text-[#0F4B2D]"
                      >
                        <FiImage className="w-3.5 h-3.5" aria-hidden="true" />
                        Replace image
                      </button>
                      <button
                        type="button"
                        onClick={clearCoverImage}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#8C2D23] hover:text-[#6B1D16]"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-10 px-4 border border-dashed border-[#A8C6AF] rounded-xl bg-[#F7FBF8] hover:bg-[#EFF6F0] transition-colors flex flex-col items-center justify-center text-center"
                  >
                    <FiUploadCloud className="w-6 h-6 text-[#15613B] mb-2" aria-hidden="true" />
                    <span className="text-sm font-medium text-[#11241A]">Choose cover image</span>
                    <span className="text-xs text-[#647C6E] mt-1">Click to browse from your device</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>

              <div className="pt-2 border-t border-[#E6F0E8] space-y-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] disabled:opacity-60 transition-colors"
                >
                  {saving
                    ? isEditing
                      ? 'Saving changes…'
                      : 'Publishing…'
                    : isEditing
                    ? 'Save changes'
                    : 'Publish essay'}
                </button>
                <Link
                  to={isEditing && id ? `/post/${id}` : '/my-posts'}
                  className="block w-full text-center py-2 px-4 text-sm font-medium text-[#4A6355] hover:text-[#11241A] transition-colors"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
