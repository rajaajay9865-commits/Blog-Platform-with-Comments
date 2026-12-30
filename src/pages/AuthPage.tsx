import { useState, type FormEvent } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';

const AUTH_IMAGE = '/src/assets/images/post_forest_canopy_1798640458961.jpg';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  const fromPath = (location.state as { from?: string } | null)?.from || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password, bio.trim());
      } else {
        await login(email.trim(), password);
      }
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          isRegister ? 'Could not create your account.' : 'Invalid email or password.'
        )
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-mendel-hero min-h-[calc(100vh-4rem)] py-12 flex items-center">
      <div className="max-w-5xl w-full mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#D3E3D7] rounded-2xl overflow-hidden">
          {/* Botanical visual panel */}
          <div className="hidden lg:block lg:col-span-5 relative bg-[#15613B]">
            <SafeImage
              src={AUTH_IMAGE}
              alt="Sunlit green conservatory leaves beneath a white glass dome"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0C2E1D]/85 via-[#0C2E1D]/35 to-transparent flex flex-col justify-end p-8 text-white">
              <p className="font-display text-2xl font-semibold leading-snug">
                Keep your drafts, uploads, and discussions in one calm journal.
              </p>
              <p className="text-sm text-white/85 mt-3 leading-relaxed">
                Accounts use bcrypt password hashing, signed JSON Web Tokens, and server-verified
                sessions.
              </p>
            </div>
          </div>

          {/* Auth form panel */}
          <div className="lg:col-span-7 p-8 sm:p-12">
            <h1 className="font-display text-3xl font-semibold text-[#11241A]">
              {isRegister ? 'Create your author account' : 'Welcome back'}
            </h1>
            <p className="text-sm text-[#4A6355] mt-2">
              {isRegister
                ? 'Start publishing essays and uploading cover photography.'
                : 'Sign in to write, edit your stories, and join reader discussions.'}
            </p>

            {error && (
              <div className="mt-6 p-3.5 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {isRegister && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-[#11241A] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Meera Ramanathan"
                    className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-[#11241A] mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium text-[#11241A] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 6 : 1}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isRegister ? 'At least 6 characters' : 'Enter your password'}
                    className="w-full pl-4 pr-11 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#647C6E] hover:text-[#11241A]"
                  >
                    {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label htmlFor="auth-bio" className="block text-sm font-medium text-[#11241A] mb-1.5">
                    Short Bio (optional)
                  </label>
                  <input
                    id="auth-bio"
                    type="text"
                    maxLength={300}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="What topics do you write about?"
                    className="w-full px-4 py-2.5 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-xl text-[#11241A] placeholder:text-[#789082] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? isRegister
                    ? 'Creating account…'
                    : 'Signing in…'
                  : isRegister
                  ? 'Create account'
                  : 'Sign in'}
              </button>
            </form>

            <p className="mt-7 text-sm text-[#4A6355]">
              {isRegister ? (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="font-medium text-[#15613B] hover:underline">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to Mendel Journal?{' '}
                  <Link to="/register" className="font-medium text-[#15613B] hover:underline">
                    Create an account
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
