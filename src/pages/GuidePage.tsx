import { useEffect, useState } from 'react';
import { FiArrowRight, FiDatabase, FiImage, FiLayers, FiLock, FiServer } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { overviewApi } from '../api/client';
import type { OverviewStats } from '../types';

const MODULES = [
  {
    id: 'intro',
    number: '01',
    title: 'Introduction to the MERN Stack',
    summary:
      'MongoDB, Express.js, React, and Node.js share JavaScript/TypeScript across every layer so data flows cleanly as JSON from database document to browser view.',
    points: [
      'MongoDB & Mongoose store flexible JSON-like documents for users, essays, and comments.',
      'Express.js on Node.js exposes clean REST endpoints for authentication, CRUD posts, and uploads.',
      'React renders responsive, component-based reading and writing interfaces.',
    ],
    codeLabel: 'Data flow overview',
    code: `React Client (Axios + react-router-dom)
  -> Express API (cookie-parser + express-session + Multer)
    -> Auth Middleware (bcrypt + jsonwebtoken)
      -> Mongoose Models (MongoDB or data/db.json fallback)`,
  },
  {
    id: 'frontend',
    number: '02',
    title: 'Setting Up the Frontend',
    summary:
      'Client-side routing, centralized HTTP requests, and crisp iconography combine into a fast single-page application.',
    points: [
      'react-router-dom handles routes such as /, /post/:id, /create, /edit/:id, /my-posts, and /login.',
      'Axios attaches credentials and in-memory JWT Bearer headers automatically on every request.',
      'react-icons supplies lightweight UI affordances for search, editing, likes, and file uploads.',
    ],
    codeLabel: 'src/api/client.ts',
    code: `export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.Authorization = \`Bearer \${memoryToken}\`;
  }
  return config;
});`,
  },
  {
    id: 'backend',
    number: '03',
    title: 'Building the Backend',
    summary:
      'An Express server coordinates environment configuration, Mongoose schemas, password hashing, JWT tokens, cookies, and sessions.',
    points: [
      'dotenv loads configuration values such as PORT and optional MONGODB_URI at server startup.',
      'bcryptjs salts and hashes user passwords before saving them to the database.',
      'jsonwebtoken signs auth tokens verified alongside cookie-parser and express-session.',
    ],
    codeLabel: 'server/auth.ts',
    code: `export async function hashPassword(plain: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

export function signAuthToken(user: PublicUser) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}`,
  },
  {
    id: 'crud',
    number: '04',
    title: 'Creating the Blog App',
    summary:
      'Protected routes ensure only signed-in authors can publish, modify, or delete their own essays while readers browse freely.',
    points: [
      'GET /api/posts filters by topic, search text, sort order, or authenticated author.',
      'POST /api/posts creates a post, estimates read time, and binds it to the caller account.',
      'PUT and DELETE verify post.authorId === req.user.id before updating or removing records.',
    ],
    codeLabel: 'server.ts',
    code: `app.delete('/api/posts/:id', requireAuth, async (req, res) => {
  const existing = await findPostById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Essay not found.' });
  if (existing.authorId !== req.user!.id) {
    return res.status(403).json({ error: 'You can only delete your own essays.' });
  }
  const removed = await deletePost(existing.id);
  if (removed?.coverImage) safeDeleteUploadedFile(removed.coverImage);
  res.json({ message: 'Essay deleted.' });
});`,
  },
  {
    id: 'multer',
    number: '05',
    title: 'Uploading Images with Multer',
    summary:
      'Multipart form uploads let authors attach cover photography and profile portraits stored on disk and served safely to React.',
    points: [
      'Multer validates MIME types against an explicit JPEG, PNG, WebP, and GIF allowlist.',
      'Uploaded files receive randomized UUID names and are capped cleanly at 5 MB.',
      'Express serves stored media from /uploads and cleans up superseded files safely.',
    ],
    codeLabel: 'server/upload.ts',
    code: `export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = MIME_TO_EXT[file.mimetype.toLowerCase()];
      cb(null, \`\${Date.now()}-\${crypto.randomUUID()}\${ext}\`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});`,
  },
];

export default function GuidePage() {
  const [activeId, setActiveId] = useState(MODULES[0].id);
  const [overview, setOverview] = useState<OverviewStats | null>(null);

  useEffect(() => {
    overviewApi.get().then(setOverview).catch(() => {});
  }, []);

  const currentModule = MODULES.find((m) => m.id === activeId) ?? MODULES[0];

  return (
    <div className="bg-white">
      <section className="bg-mendel-hero border-b border-[#D3E3D7] py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="text-sm font-medium text-[#15613B] mb-3">Architecture Walkthrough</p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#11241A] leading-tight max-w-2xl">
            How Mendel Journal implements the MERN stack
          </h1>
          <p className="mt-4 text-base text-[#4A6355] max-w-2xl leading-relaxed">
            Explore the five building blocks behind this application—from Express authentication
            middleware to server-side image storage with Multer.
          </p>

          {/* Compact real-state architecture strip */}
          <div className="mt-10 pt-8 border-t border-[#D3E3D7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <FiDatabase className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11241A]">Persistence Layer</p>
                <p className="text-xs text-[#4A6355] mt-0.5">
                  {overview?.storageMode === 'mongodb'
                    ? 'Connected to MongoDB via Mongoose'
                    : 'Mongoose schemas ready; local document store active'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiLock className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11241A]">Auth &amp; Sessions</p>
                <p className="text-xs text-[#4A6355] mt-0.5">
                  bcrypt, jsonwebtoken, cookie-parser &amp; express-session
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiServer className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11241A]">Express REST API</p>
                <p className="text-xs text-[#4A6355] mt-0.5 tabular-nums">
                  {overview ? `${overview.totalPosts} essays available` : 'CRUD endpoints active'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FiImage className="w-5 h-5 text-[#15613B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#11241A]">Multer Media Disk</p>
                <p className="text-xs text-[#4A6355] mt-0.5 tabular-nums">
                  {overview
                    ? `${overview.uploadedImages} uploaded ${overview.uploadedImages === 1 ? 'image' : 'images'} on server`
                    : 'Serving uploads from /uploads'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Interactive module selector */}
          <nav
            className="lg:col-span-4 space-y-2"
            aria-label="MERN tutorial chapters"
          >
            {MODULES.map((mod) => {
              const active = mod.id === activeId;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveId(mod.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#EFF6F0] border-[#B4CCB9] text-[#11241A]'
                      : 'bg-white border-[#E6F0E8] text-[#4A6355] hover:bg-[#F7FBF8] hover:text-[#11241A]'
                  }`}
                >
                  <span className="text-xs font-medium text-[#15613B] block mb-1">
                    {mod.number}. Chapter
                  </span>
                  <span className="font-display text-base font-semibold block leading-snug">
                    {mod.title}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Active chapter details */}
          <div className="lg:col-span-8 bg-white border border-[#D3E3D7] rounded-2xl p-7 sm:p-10">
            <div className="flex items-center gap-2 text-xs font-medium text-[#15613B] mb-3">
              <FiLayers className="w-4 h-4" aria-hidden="true" />
              <span>Chapter {currentModule.number}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A]">
              {currentModule.title}
            </h2>
            <p className="mt-3 text-base text-[#4A6355] leading-relaxed">
              {currentModule.summary}
            </p>

            <ul className="mt-6 space-y-3 border-t border-[#E6F0E8] pt-6">
              {currentModule.points.map((point, idx) => (
                <li key={idx} className="text-sm text-[#243B2E] leading-relaxed flex items-start gap-3">
                  <span className="font-mono text-xs text-[#15613B] mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl overflow-hidden border border-[#D3E3D7]">
              <div className="bg-[#EFF6F0] px-4 py-2.5 border-b border-[#D3E3D7] text-xs font-mono text-[#2A4A38]">
                {currentModule.codeLabel}
              </div>
              <pre className="p-5 bg-[#102118] text-[#E4F2E7] text-xs sm:text-[13px] font-mono leading-relaxed overflow-x-auto">
                <code>{currentModule.code}</code>
              </pre>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6F0E8] flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
              >
                Try the live editor
                <FiArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/"
                className="text-sm font-medium text-[#4A6355] hover:text-[#11241A] transition-colors"
              >
                Return to journal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
