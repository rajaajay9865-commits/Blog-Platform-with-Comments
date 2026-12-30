import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#F2F7F3] border-t border-[#D3E3D7] mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <Link to="/" className="font-display text-2xl font-semibold text-[#11241A]">
            Mendel Journal
          </Link>
          <p className="text-sm text-[#4A6355] mt-3 leading-relaxed max-w-sm">
            An editorial publishing platform dedicated to full-stack engineering, botanical
            observation, and calm architecture—built end-to-end with MongoDB, Express, React, and
            Node.js.
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold text-[#11241A] mb-3.5">Publication</h3>
          <ul className="space-y-2.5 text-sm text-[#4A6355]">
            <li>
              <Link to="/" className="hover:text-[#15613B] transition-colors">
                Journal Archive
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[#15613B] transition-colors">
                About &amp; Editors
              </Link>
            </li>
            <li>
              <Link to="/create" className="hover:text-[#15613B] transition-colors">
                Write an Essay
              </Link>
            </li>
            <li>
              <Link to="/my-posts" className="hover:text-[#15613B] transition-colors">
                My Stories
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold text-[#11241A] mb-3.5">Documentation</h3>
          <ul className="space-y-2.5 text-sm text-[#4A6355]">
            <li>
              <Link to="/guide" className="hover:text-[#15613B] transition-colors">
                MERN Stack Walkthrough
              </Link>
            </li>
            <li>
              <Link to="/guide" className="hover:text-[#15613B] transition-colors">
                REST API Reference
              </Link>
            </li>
            <li>
              <Link to="/guide" className="hover:text-[#15613B] transition-colors">
                Mongoose Schemas
              </Link>
            </li>
            <li>
              <Link to="/guide" className="hover:text-[#15613B] transition-colors">
                Multer Upload Pipeline
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold text-[#11241A] mb-3.5">Author Account</h3>
          <ul className="space-y-2.5 text-sm text-[#4A6355]">
            <li>
              <Link to="/register" className="hover:text-[#15613B] transition-colors">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-[#15613B] transition-colors">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-[#15613B] transition-colors">
                Author Profile
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#D3E3D7]/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 text-xs text-[#647C6E] flex flex-col sm:flex-row justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} Mendel Journal. All rights reserved.</span>
          <span>Named in honor of Gregor Mendel&apos;s patient scientific record-keeping.</span>
        </div>
      </div>
    </footer>
  );
}
