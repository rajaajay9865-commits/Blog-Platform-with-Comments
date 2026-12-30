import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { FiLogOut, FiUploadCloud, FiUser } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatEditorialDate } from '../types';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!user) return null;

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Please choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Avatar must be 5 MB or smaller.');
      return;
    }
    setError('');
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('bio', bio.trim());
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      await updateProfile(formData);
      setAvatarFile(null);
      setMessage('Profile updated.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="bg-mendel-soft min-h-[calc(100vh-4rem)] py-12">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#11241A]">
              Author Profile
            </h1>
            <p className="text-sm text-[#4A6355] mt-1">
              Member since {formatEditorialDate(user.createdAt)} &middot; {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#4A6355] bg-white border border-[#D3E3D7] rounded-lg hover:text-[#11241A] hover:bg-[#F7FBF8] transition-colors whitespace-nowrap"
          >
            <FiLogOut className="w-4 h-4" aria-hidden="true" />
            Sign out
          </button>
        </div>

        <form onSubmit={handleSave} className="bg-white border border-[#D3E3D7] rounded-2xl p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3.5 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E]">
              {error}
            </div>
          )}
          {message && (
            <div className="p-3.5 bg-[#EAF5EC] border border-[#BEDBC5] rounded-xl text-sm text-[#145333]">
              {message}
            </div>
          )}

          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full overflow-hidden border border-[#D3E3D7] bg-[#EAF3EC] flex items-center justify-center shrink-0">
              {avatarPreview ? (
                <img src={avatarPreview} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <FiUser className="w-8 h-8 text-[#15613B]" aria-hidden="true" />
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#11241A] bg-[#F7FBF8] border border-[#C6DACA] rounded-lg hover:bg-[#EFF6F0] transition-colors"
              >
                <FiUploadCloud className="w-4 h-4 text-[#15613B]" aria-hidden="true" />
                Upload portrait
              </button>
              <p className="text-xs text-[#647C6E] mt-1.5">
                Stored on the server via Multer (max 5 MB).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="sr-only"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#11241A] mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-sm font-medium text-[#11241A] mb-1.5">
              Author Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={300}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A brief note displayed beneath your essays"
              className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors resize-y"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] disabled:opacity-60 transition-colors"
            >
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
