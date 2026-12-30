import { useState } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      isActive
        ? 'text-[#15613B] border-b border-[#15613B]'
        : 'text-[#4A6355] hover:text-[#11241A]'
    }`;

  const handleSignOut = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#D3E3D7]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-[#11241A] whitespace-nowrap shrink-0"
        >
          Mendel
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Journal
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/my-posts" className={navLinkClass}>
            My Stories
          </NavLink>
          <NavLink to="/guide" className={navLinkClass}>
            MERN Guide
          </NavLink>
          {user ? (
            <NavLink to="/profile" className={navLinkClass}>
              Profile
            </NavLink>
          ) : (
            <NavLink to="/login" className={navLinkClass}>
              Sign in
            </NavLink>
          )}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="hidden md:flex items-center shrink-0">
          <Link
            to={user ? '/create' : '/register'}
            className="px-4 py-2 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15613B]"
          >
            {user ? 'Write Story' : 'Get Started'}
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#11241A] hover:bg-[#F2F7F3] transition-colors"
        >
          {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation sheet */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#D3E3D7] px-5 py-4 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 text-sm font-medium text-[#11241A]"
          >
            Journal
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 text-sm font-medium text-[#11241A]"
          >
            About
          </NavLink>
          <NavLink
            to="/my-posts"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 text-sm font-medium text-[#11241A]"
          >
            My Stories
          </NavLink>
          <NavLink
            to="/guide"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 text-sm font-medium text-[#11241A]"
          >
            MERN Guide
          </NavLink>
          {user ? (
            <>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#11241A]"
              >
                Profile
              </NavLink>
              <button
                type="button"
                onClick={handleSignOut}
                className="block w-full text-left py-2.5 text-sm font-medium text-[#4A6355]"
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-sm font-medium text-[#11241A]"
            >
              Sign in
            </NavLink>
          )}
          <div className="pt-2">
            <Link
              to={user ? '/create' : '/register'}
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
            >
              {user ? 'Write Story' : 'Get Started'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
