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
      'MongoDB, Express.js, React, and Node.js share JavaScript and TypeScript across every layer so structured JSON documents flow smoothly from database storage to the browser interface.',
    points: [
      'MongoDB & Mongoose model users, essays, and embedded comments with strict schema validation.',
      'Express.js on Node.js exposes clean REST endpoints for authentication, CRUD publishing, and media uploads.',
      'React renders responsive reading and writing views powered by hooks and modular components.',
    ],
    codeLabel: 'End-to-end request flow',
    code: `React Client (Axios + react-router-dom + react-icons)
  -> Express Server (cookie-parser + express-session + Multer)
    -> Security Layer (CSRF check + bcrypt + jsonwebtoken)
      -> Mongoose Models (MongoDB via MONGODB_URI or data/db.json)`,
  },
  {
    id: 'frontend',
    number: '02',
    title: 'Setting Up the Frontend',
    summary:
      'Client-side routing, centralized HTTP requests, and crisp iconography combine into a fast, cohesive single-page application.',
    points: [
      'react-router-dom powers routes for /, /about, /guide, /post/:id, /create, /edit/:id, /my-posts, /profile, and auth pages.',
      'Axios configures credentials, CSRF headers, and an in-memory JWT Bearer interceptor automatically.',
      'react-icons supplies lightweight UI affordances for search, editing, likes, comments, and file selection.',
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
      'dotenv loads runtime configuration values such as PORT and optional MONGODB_URI at startup.',
      'bcryptjs salts and hashes every password before saving—plaintext passwords are never persisted.',
      'jsonwebtoken signs auth tokens paired with cookie-parser, HttpOnly cookies, and express-session.',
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
      'Protected routes ensure only authenticated authors can publish, edit, or delete their own essays while public readers explore freely.',
    points: [
      'GET /api/posts filters by topic, search query, sort order, or authenticated author ownership.',
      'POST /api/posts creates a post, estimates read time, generates a URL slug, and assigns the author.',
      'PUT and DELETE enforce post.authorId === req.user.id before altering or removing records.',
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
      'Multer validates MIME types strictly against JPEG, PNG, WebP, and GIF allowlists.',
      'Stored files receive randomized UUID names and are capped cleanly at 5 MB per request.',
      'Express serves images from /uploads (returning 404 when missing) and cleans up replaced files safely.',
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

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/overview', auth: 'Public', desc: 'Returns live post, author, category, like, and upload counts.' },
  { method: 'POST', path: '/api/auth/register', auth: 'Public', desc: 'Creates author account with bcrypt hash, JWT cookie, and session.' },
  { method: 'POST', path: '/api/auth/login', auth: 'Public', desc: 'Verifies credentials and issues signed JWT and session cookie.' },
  { method: 'POST', path: '/api/auth/logout', auth: 'Public', desc: 'Clears auth cookie and destroys active server session.' },
  { method: 'GET', path: '/api/auth/me', auth: 'Required', desc: 'Returns the currently authenticated author profile.' },
  { method: 'PUT', path: '/api/auth/profile', auth: 'Required', desc: 'Updates display name, bio, and optional avatar via Multer.' },
  { method: 'GET', path: '/api/posts', auth: 'Public*', desc: 'Lists essays with category, search, sort, and mine=true filters.' },
  { method: 'GET', path: '/api/posts/:id', auth: 'Public', desc: 'Fetches a single essay including comments and author bio.' },
  { method: 'POST', path: '/api/posts', auth: 'Required', desc: 'Publishes a new essay with optional Multer cover image upload.' },
  { method: 'PUT', path: '/api/posts/:id', auth: 'Owner', desc: 'Updates essay details or replaces/removes cover photograph.' },
  { method: 'DELETE', path: '/api/posts/:id', auth: 'Owner', desc: 'Deletes an essay and safely removes its uploaded image file.' },
  { method: 'POST', path: '/api/posts/:id/like', auth: 'Required', desc: 'Toggles reader appreciation on an essay.' },
  { method: 'POST', path: '/api/posts/:id/comments', auth: 'Required', desc: 'Appends a validated response to the essay discussion.' },
  { method: 'DELETE', path: '/api/posts/:id/comments/:cid', auth: 'Owner', desc: 'Removes a comment by its author or the parent essay author.' },
];

const PACKAGE_STACK = [
  { layer: 'Frontend Routing', pkg: 'react-router-dom', purpose: 'Client-side SPA navigation and protected route guards.' },
  { layer: 'HTTP Client', pkg: 'axios', purpose: 'API requests, multipart image forms, and auth header interceptors.' },
  { layer: 'UI Iconography', pkg: 'react-icons', purpose: 'Crisp Feather icons for functional UI affordances.' },
  { layer: 'Server Framework', pkg: 'express', purpose: 'REST endpoints, static media serving, and Vite dev integration.' },
  { layer: 'Database Modeling', pkg: 'mongoose', purpose: 'Typed schemas for User, Post, and embedded Comment documents.' },
  { layer: 'Password Security', pkg: 'bcryptjs', purpose: 'Per-user salted password hashing and verification.' },
  { layer: 'Auth & Sessions', pkg: 'jsonwebtoken, cookie-parser, express-session', purpose: 'Signed tokens, HttpOnly cookies, and server sessions.' },
  { layer: 'File Uploads', pkg: 'multer', purpose: 'Multipart parsing, MIME filtering, size caps, and disk storage.' },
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
          <p className="text-sm font-medium text-[#15613B] mb-3">Technical Documentation</p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#11241A] leading-tight max-w-3xl">
            How Mendel Journal implements the MERN stack
          </h1>
          <p className="mt-4 text-base text-[#4A6355] max-w-2xl leading-relaxed">
            Explore the five tutorial modules, complete REST API reference, database schemas, and
            package architecture running this live publishing platform.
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
                  {overview ? `${overview.totalPosts} essays across ${overview.totalCategories} topics` : '14 documented endpoints'}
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

      {/* Interactive 5-Chapter Guide */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <nav className="lg:col-span-4 space-y-2" aria-label="MERN tutorial chapters">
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
                    Chapter {mod.number}
                  </span>
                  <span className="font-display text-base font-semibold block leading-snug">
                    {mod.title}
                  </span>
                </button>
              );
            })}
          </nav>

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
                to="/about"
                className="text-sm font-medium text-[#4A6355] hover:text-[#11241A] transition-colors"
              >
                About the journal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* REST API Reference */}
      <section className="bg-mendel-soft border-y border-[#D3E3D7] py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl font-semibold text-[#11241A]">
              REST API Reference
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#4A6355] leading-relaxed">
              Every route mounted on the Express server. Authenticated routes accept either an
              HttpOnly session cookie or an Authorization Bearer token.
            </p>
          </div>

          <div className="bg-white border border-[#D3E3D7] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D3E3D7] bg-[#F4F9F5] text-xs font-medium text-[#4A6355]">
                    <th className="py-3.5 px-5 whitespace-nowrap">Method</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Endpoint</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Access</th>
                    <th className="py-3.5 px-5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F0E8] text-sm">
                  {API_ENDPOINTS.map((ep) => (
                    <tr key={`${ep.method}-${ep.path}`} className="hover:bg-[#F9FCFA] transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-medium text-[#15613B] whitespace-nowrap">
                        {ep.method}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#11241A] whitespace-nowrap">
                        {ep.path}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#647C6E] whitespace-nowrap">
                        {ep.auth}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-[#4A6355]">
                        {ep.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 bg-[#F9FCFA] border-t border-[#E6F0E8] text-xs text-[#647C6E]">
              * Passing <span className="font-mono text-[#11241A]">?mine=true</span> on{' '}
              <span className="font-mono text-[#11241A]">GET /api/posts</span> requires authentication.
            </div>
          </div>
        </div>
      </section>

      {/* Database Schemas */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl font-semibold text-[#11241A]">
            Mongoose Document Schemas
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#4A6355] leading-relaxed">
            Defined in <span className="font-mono text-[#11241A] text-xs">server/models.ts</span> and mirrored cleanly by the local persistent store.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <div className="rounded-2xl overflow-hidden border border-[#D3E3D7]">
            <div className="bg-[#EFF6F0] px-5 py-3 border-b border-[#D3E3D7] flex items-center justify-between">
              <span className="font-display text-base font-semibold text-[#11241A]">User Schema</span>
              <span className="text-xs font-mono text-[#4A6355]">users</span>
            </div>
            <pre className="p-5 bg-[#102118] text-[#E4F2E7] text-xs font-mono leading-relaxed overflow-x-auto">
              <code>{`{
  name:         String (required, max 80)
  email:        String (required, unique, lowercase)
  passwordHash: String (required, bcryptjs salt 10)
  bio:          String (default "", max 300)
  avatarUrl:    String (default "", /uploads/...)
  role:         "author" | "editor"
  createdAt:    Date (timestamp)
}`}</code>
            </pre>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#D3E3D7]">
            <div className="bg-[#EFF6F0] px-5 py-3 border-b border-[#D3E3D7] flex items-center justify-between">
              <span className="font-display text-base font-semibold text-[#11241A]">Post &amp; Comment Schema</span>
              <span className="text-xs font-mono text-[#4A6355]">posts</span>
            </div>
            <pre className="p-5 bg-[#102118] text-[#E4F2E7] text-xs font-mono leading-relaxed overflow-x-auto">
              <code>{`{
  title, slug, category, excerpt, content
  coverImage:      String (/uploads/... or asset path)
  authorId:        String (indexed)
  authorName, authorBio, authorAvatar
  readTimeMinutes: Number
  likes:           String[] (user IDs)
  comments:        [{ id, authorId, authorName, text, createdAt }]
  createdAt, updatedAt
}`}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Core Stack Packages Table */}
      <section className="bg-mendel-soft border-t border-[#D3E3D7] py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl font-semibold text-[#11241A]">
              Core Technology Stack
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#4A6355] leading-relaxed">
              Every dependency plays a single clear role across routing, persistence, security, and
              media handling.
            </p>
          </div>

          <div className="bg-white border border-[#D3E3D7] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D3E3D7] bg-[#F4F9F5] text-xs font-medium text-[#4A6355]">
                    <th className="py-3.5 px-5 whitespace-nowrap">Layer</th>
                    <th className="py-3.5 px-5 whitespace-nowrap">Package(s)</th>
                    <th className="py-3.5 px-5">Responsibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6F0E8] text-sm">
                  {PACKAGE_STACK.map((row) => (
                    <tr key={row.layer} className="hover:bg-[#F9FCFA] transition-colors">
                      <td className="py-3.5 px-5 font-medium text-[#11241A] whitespace-nowrap">
                        {row.layer}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#15613B] whitespace-nowrap">
                        {row.pkg}
                      </td>
                      <td className="py-3.5 px-5 text-[#4A6355]">
                        {row.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-8 bg-white border border-[#D3E3D7] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#11241A]">
                Connecting MongoDB (Optional)
              </h3>
              <p className="text-sm text-[#4A6355] mt-1.5 max-w-2xl leading-relaxed">
                By default Mendel Journal persists essays and accounts to{' '}
                <span className="font-mono text-xs text-[#11241A]">data/db.json</span> so it runs
                with zero setup. Add a <span className="font-mono text-xs text-[#11241A]">MONGODB_URI</span>{' '}
                environment variable anytime to switch directly to MongoDB via Mongoose.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors whitespace-nowrap shrink-0"
            >
              Test it live
              <FiArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
