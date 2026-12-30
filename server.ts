import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import session from 'express-session';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  clearAuthCookie,
  hashPassword,
  isValidSafeImageUrl,
  optionalAuth,
  requireAuth,
  SESSION_SECRET,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  addPostComment,
  CATEGORIES,
  createPost,
  createUser,
  deletePost,
  findPostById,
  findUserByEmail,
  findUserById,
  getOverviewStats,
  initDatabase,
  listPosts,
  removePostComment,
  togglePostLike,
  toPublicUser,
  updatePost,
  updateUserProfile,
} from './server/store.ts';
import {
  countUploadedFiles,
  imageUpload,
  safeDeleteUploadedFile,
  UPLOADS_DIR,
} from './server/upload.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function handleSingleUpload(fieldName: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    imageUpload.single(fieldName)(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
          return;
        }
        res.status(400).json({ error: 'Upload failed. Please try another image file.' });
        return;
      }
      if (err instanceof Error) {
        res.status(400).json({ error: err.message });
        return;
      }
      next();
    });
  };
}

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(
    session({
      name: 'mendel.sid',
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: IS_PROD ? 'none' : 'lax',
        secure: IS_PROD,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  // Serve server-uploaded images stored by Multer
  app.use('/uploads', express.static(UPLOADS_DIR, { dotfiles: 'deny', maxAge: '7d' }));
  app.use('/uploads', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Uploaded image not found.' });
  });

  // ------------------------------------------------------------------
  // Overview & Health
  // ------------------------------------------------------------------
  app.get('/api/overview', async (_req: Request, res: Response) => {
    try {
      const stats = await getOverviewStats();
      res.json({
        ...stats,
        uploadedImages: countUploadedFiles(),
        categories: CATEGORIES,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load journal overview.' });
    }
  });

  // ------------------------------------------------------------------
  // Authentication routes (bcrypt + JWT + cookie-parser + session)
  // ------------------------------------------------------------------
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim().slice(0, 300) : '';

      if (name.length < 2 || name.length > 80) {
        res.status(400).json({ error: 'Please enter a full name (2 to 80 characters).' });
        return;
      }
      if (!isValidEmail(email) || email.length > 120) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Password must be at least 6 characters long.' });
        return;
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await createUser({ name, email, passwordHash, bio });
      const publicUser = toPublicUser(user);
      const token = signAuthToken(publicUser);

      req.session.userId = publicUser.id;
      req.session.userEmail = publicUser.email;
      setAuthCookie(req, res, token);

      res.status(201).json({ user: publicUser, token });
    } catch {
      res.status(500).json({ error: 'Registration could not be completed. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!isValidEmail(email) || !password) {
        res.status(400).json({ error: 'Please provide both email and password.' });
        return;
      }

      const user = await findUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const publicUser = toPublicUser(user);
      const token = signAuthToken(publicUser);

      req.session.userId = publicUser.id;
      req.session.userEmail = publicUser.email;
      setAuthCookie(req, res, token);

      res.json({ user: publicUser, token });
    } catch {
      res.status(500).json({ error: 'Sign in failed. Please try again.' });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearAuthCookie(req, res);
    req.session.destroy(() => {
      res.json({ message: 'Signed out successfully.' });
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.user });
  });

  app.put(
    '/api/auth/profile',
    requireAuth,
    handleSingleUpload('avatar'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user!.id;
        const current = await findUserById(userId);
        if (!current) {
          res.status(404).json({ error: 'Account not found.' });
          return;
        }

        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : current.name;
        const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : current.bio;

        if (name.length < 2 || name.length > 80) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
          return;
        }
        if (bio.length > 300) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Bio must be 300 characters or fewer.' });
          return;
        }

        let avatarUrl = current.avatarUrl;
        if (req.file) {
          if (current.avatarUrl) {
            safeDeleteUploadedFile(current.avatarUrl);
          }
          avatarUrl = `/uploads/${req.file.filename}`;
        }

        const updated = await updateUserProfile(userId, { name, bio, avatarUrl });
        if (!updated) {
          res.status(404).json({ error: 'Account not found.' });
          return;
        }

        res.json({ user: toPublicUser(updated) });
      } catch {
        res.status(500).json({ error: 'Could not update profile.' });
      }
    }
  );

  // ------------------------------------------------------------------
  // Blog Posts CRUD + Multer Image Uploads + Likes + Comments
  // ------------------------------------------------------------------
  app.get('/api/posts', optionalAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const sort = req.query.sort === 'popular' ? 'popular' : 'newest';
      const mine = req.query.mine === 'true';

      if (mine && !req.user) {
        res.status(401).json({ error: 'Sign in to view your essays.' });
        return;
      }

      const posts = await listPosts({
        category,
        search,
        sort,
        authorId: mine && req.user ? req.user.id : undefined,
      });

      res.json({ posts });
    } catch {
      res.status(500).json({ error: 'Could not load blog posts.' });
    }
  });

  app.get('/api/posts/:id', async (req: Request, res: Response) => {
    try {
      const post = await findPostById(req.params.id);
      if (!post) {
        res.status(404).json({ error: 'Essay not found.' });
        return;
      }
      res.json({ post });
    } catch {
      res.status(500).json({ error: 'Could not load essay.' });
    }
  });

  app.post(
    '/api/posts',
    requireAuth,
    handleSingleUpload('image'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
        const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Tutorial';
        const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : '';
        const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
        const fallbackImageUrl =
          typeof req.body?.coverImageUrl === 'string' ? req.body.coverImageUrl.trim() : '';

        if (title.length < 3 || title.length > 160) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Title must be between 3 and 160 characters.' });
          return;
        }
        if (content.length < 20 || content.length > 30000) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Article content must be at least 20 characters.' });
          return;
        }
        const safeCategory = (CATEGORIES as readonly string[]).includes(category)
          ? category
          : 'Tutorial';

        let coverImage = '';
        if (req.file) {
          coverImage = `/uploads/${req.file.filename}`;
        } else if (fallbackImageUrl && isValidSafeImageUrl(fallbackImageUrl)) {
          coverImage = fallbackImageUrl;
        } else if (fallbackImageUrl) {
          res.status(400).json({ error: 'Please provide a valid http(s) image URL or upload a file.' });
          return;
        }

        const authorRecord = await findUserById(req.user!.id);
        if (!authorRecord) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(401).json({ error: 'Author account not found.' });
          return;
        }

        const created = await createPost({
          title,
          category: safeCategory,
          excerpt: excerpt.slice(0, 320),
          content,
          coverImage,
          author: authorRecord,
        });

        res.status(201).json({ post: created });
      } catch {
        if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
        res.status(500).json({ error: 'Could not publish essay.' });
      }
    }
  );

  app.put(
    '/api/posts/:id',
    requireAuth,
    handleSingleUpload('image'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const existing = await findPostById(req.params.id);
        if (!existing) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(404).json({ error: 'Essay not found.' });
          return;
        }
        if (existing.authorId !== req.user!.id) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(403).json({ error: 'You can only edit your own essays.' });
          return;
        }

        const title = typeof req.body?.title === 'string' ? req.body.title.trim() : existing.title;
        const category =
          typeof req.body?.category === 'string' ? req.body.category.trim() : existing.category;
        const excerpt =
          typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : existing.excerpt;
        const content =
          typeof req.body?.content === 'string' ? req.body.content.trim() : existing.content;
        const removeCover = req.body?.removeCover === 'true';

        if (title.length < 3 || title.length > 160) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Title must be between 3 and 160 characters.' });
          return;
        }
        if (content.length < 20 || content.length > 30000) {
          if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
          res.status(400).json({ error: 'Article content must be at least 20 characters.' });
          return;
        }

        const safeCategory = (CATEGORIES as readonly string[]).includes(category)
          ? category
          : existing.category;

        let coverImage = existing.coverImage;
        if (req.file) {
          if (existing.coverImage) safeDeleteUploadedFile(existing.coverImage);
          coverImage = `/uploads/${req.file.filename}`;
        } else if (removeCover) {
          if (existing.coverImage) safeDeleteUploadedFile(existing.coverImage);
          coverImage = '';
        }

        const updated = await updatePost(existing.id, {
          title,
          category: safeCategory,
          excerpt: excerpt.slice(0, 320),
          content,
          coverImage,
        });

        res.json({ post: updated });
      } catch {
        if (req.file) safeDeleteUploadedFile(`/uploads/${req.file.filename}`);
        res.status(500).json({ error: 'Could not update essay.' });
      }
    }
  );

  app.delete('/api/posts/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const existing = await findPostById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Essay not found.' });
        return;
      }
      if (existing.authorId !== req.user!.id) {
        res.status(403).json({ error: 'You can only delete your own essays.' });
        return;
      }

      const removed = await deletePost(existing.id);
      if (removed?.coverImage) {
        safeDeleteUploadedFile(removed.coverImage);
      }

      res.json({ message: 'Essay deleted.' });
    } catch {
      res.status(500).json({ error: 'Could not delete essay.' });
    }
  });

  app.post('/api/posts/:id/like', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updated = await togglePostLike(req.params.id, req.user!.id);
      if (!updated) {
        res.status(404).json({ error: 'Essay not found.' });
        return;
      }
      res.json({ post: updated });
    } catch {
      res.status(500).json({ error: 'Could not update appreciation.' });
    }
  });

  app.post(
    '/api/posts/:id/comments',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
        if (text.length < 2 || text.length > 1000) {
          res.status(400).json({ error: 'Comment must be between 2 and 1,000 characters.' });
          return;
        }
        const updated = await addPostComment(req.params.id, {
          authorId: req.user!.id,
          authorName: req.user!.name,
          text,
        });
        if (!updated) {
          res.status(404).json({ error: 'Essay not found.' });
          return;
        }
        res.status(201).json({ post: updated });
      } catch {
        res.status(500).json({ error: 'Could not post comment.' });
      }
    }
  );

  app.delete(
    '/api/posts/:id/comments/:commentId',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const post = await findPostById(req.params.id);
        if (!post) {
          res.status(404).json({ error: 'Essay not found.' });
          return;
        }
        const targetComment = post.comments.find((c) => c.id === req.params.commentId);
        if (!targetComment) {
          res.status(404).json({ error: 'Comment not found.' });
          return;
        }
        if (targetComment.authorId !== req.user!.id && post.authorId !== req.user!.id) {
          res.status(403).json({ error: 'You cannot remove this comment.' });
          return;
        }

        const updated = await removePostComment(post.id, targetComment.id);
        res.json({ post: updated });
      } catch {
        res.status(500).json({ error: 'Could not delete comment.' });
      }
    }
  );

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ------------------------------------------------------------------
  // Frontend Serving (Vite middleware in dev, dist/ static in prod)
  // ------------------------------------------------------------------
  if (!IS_PROD) {
    process.env.DISABLE_HMR = 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // HMR is disabled in this environment; keep Vite's style/helper exports intact
    // while skipping the WebSocket connection that would otherwise reject unhandled.
    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR disabled */'
        );
        res.type('application/javascript').send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] Mendel Journal listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
