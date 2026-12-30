import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#F2F7F3] border-t border-[#D3E3D7] mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link to="/" className="font-display text-lg font-semibold text-[#11241A]">
            Mendel Journal
          </Link>
          <p className="text-sm text-[#4A6355] mt-1">
            Full-stack publishing built with MongoDB, Express, React, and Node.js.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-[#4A6355]" aria-label="Footer links">
          <Link to="/" className="hover:text-[#11241A] transition-colors whitespace-nowrap">
            Journal
          </Link>
          <Link to="/guide" className="hover:text-[#11241A] transition-colors whitespace-nowrap">
            MERN Guide
          </Link>
          <Link to="/create" className="hover:text-[#11241A] transition-colors whitespace-nowrap">
            Write Story
          </Link>
          <Link to="/my-posts" className="hover:text-[#11241A] transition-colors whitespace-nowrap">
            My Stories
          </Link>
        </nav>
      </div>
      <div className="border-t border-[#D3E3D7]/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 text-xs text-[#647C6E] flex flex-col sm:flex-row justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} Mendel Journal. All rights reserved.</span>
          <span>Named in honor of Gregor Mendel&apos;s patient scientific record-keeping.</span>
        </div>
      </div>
    </footer>
  );
}
