import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { PostModel, UserModel, type IPostDoc, type IUserDoc } from './models.ts';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatarUrl: string;
  role: 'author' | 'editor';
  createdAt: string;
}

export interface StoredComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface StoredPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorId: string;
  authorName: string;
  authorBio: string;
  authorAvatar: string;
  readTimeMinutes: number;
  likes: string[];
  comments: StoredComment[];
  isArchivedSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
  role: 'author' | 'editor';
  createdAt: string;
}

interface DatabaseFileShape {
  users: StoredUser[];
  posts: StoredPost[];
}

export const CATEGORIES = [
  'Tutorial',
  'Engineering',
  'Botany',
  'Architecture',
  'Design',
] as const;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

let useMongo = false;
let memoryDb: DatabaseFileShape = { users: [], posts: [] };
let writeQueue: Promise<void> = Promise.resolve();

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72) || 'untitled-essay';
}

export function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function buildSeedPosts(): StoredPost[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      id: 'post-mern-architecture',
      title: 'Building a Full-Stack Blog with the MERN Architecture',
      slug: 'building-a-full-stack-blog-with-the-mern-architecture',
      category: 'Tutorial',
      excerpt: 'How MongoDB, Express, React, and Node.js unify around a single language to power clean publishing workflows from database schema to browser canvas.',
      content: `## Why one language across the stack matters

Modern publishing platforms demand rapid iteration across data modeling, REST endpoints, authentication, and rich client interfaces. The MERN stack—MongoDB, Express.js, React, and Node.js—keeps every layer inside JavaScript and TypeScript, reducing friction when passing structured JSON documents from storage to the browser.

In Mendel Journal, Mongoose defines strict schemas for authors, essays, and threaded comments. Those same shapes travel cleanly over HTTP through Axios interceptors to React components routed with react-router-dom.

## Connecting the client and Express server

A clean separation of concerns begins at the API boundary. Every mutation—registering an account, creating an essay, uploading a cover photograph, or toggling a like—passes through Express middleware that validates input types and verifies caller identity before touching persistence.

On the frontend, Axios handles request headers, multipart form uploads for images, and centralized error parsing so individual views stay calm, legible, and focused on reading and writing.

## Authentication that stays out of the way

Signing up hashes passwords with bcrypt using a per-user salt, never storing plaintext credentials. Once authenticated, the server issues a signed JSON Web Token paired with an HttpOnly cookie and Express session state. Protected routes verify ownership before permitting edits or deletions, keeping every author's drafts strictly their own.

## Looking ahead

Once your core CRUD loop works end-to-end, adding server-side image storage with Multer and editorial polish turns a bare API exercise into a durable journal ready for real readers.`,
      coverImage: '/src/assets/images/post_mern_workspace_1798640458093.jpg',
      authorId: 'archive-maya',
      authorName: 'Dr. Maya Subramanian',
      authorBio: 'Systems engineer and technical editor documenting pragmatic full-stack web architecture.',
      authorAvatar: '',
      readTimeMinutes: 4,
      likes: ['reader-1', 'reader-2', 'reader-3', 'reader-4'],
      comments: [
        {
          id: 'comment-seed-1',
          authorId: 'archive-arjun',
          authorName: 'Arjun Krishnan',
          text: 'The breakdown of keeping schemas aligned between Mongoose and the React client makes the data flow immediately clear.',
          createdAt: new Date(now - 2 * day).toISOString(),
        },
      ],
      isArchivedSeed: true,
      createdAt: new Date(now - 1 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
    },
    {
      id: 'post-biophilic-spaces',
      title: 'Daylight, White Plaster, and Quiet Rooms for Deep Work',
      slug: 'daylight-white-plaster-and-quiet-rooms-for-deep-work',
      category: 'Architecture',
      excerpt: 'Lessons from botanical pavilions and courtyard libraries on designing calm digital and physical spaces that reduce visual fatigue.',
      content: `## Rooms that let attention settle

Walk into a sunlit conservatory pavilion and notice what disappears first: visual noise. Smooth white walls reflect daylight softly across timber tables, while living green foliage anchors the eye without demanding effort. The result is an environment where reading feels unhurried.

Software interfaces benefit from the exact same restraint. By pairing generous white canvas space with measured botanical green accents, readers scan titles, photographs, and prose naturally rather than fighting competing banners and borders.

## Surface contrast over ornament

Architects rarely paint loud outlines around every doorway. Instead, subtle shifts in surface tone, hairline shadow joints, and balanced proportions guide movement cleanly from courtyard to reading room.

In web typography, limiting palettes to crisp white, whisper-soft sage surfaces, and deep forest ink achieves hierarchy effortlessly while maintaining strong legibility for long-form essays.

## Designing for endurance

Whether drafting an article or reviewing research notes, the best workspaces disappear behind the work itself. Quiet proportions, predictable navigation, and airy spacing reward readers who linger past the first paragraph.`,
      coverImage: '/src/assets/images/post_green_architecture_1798640458236.jpg',
      authorId: 'archive-clara',
      authorName: 'Clara Lindqvist',
      authorBio: 'Architectural writer studying daylight, biophilic libraries, and spatial clarity.',
      authorAvatar: '',
      readTimeMinutes: 3,
      likes: ['reader-1', 'reader-5', 'reader-6'],
      comments: [],
      isArchivedSeed: true,
      createdAt: new Date(now - 3 * day).toISOString(),
      updatedAt: new Date(now - 3 * day).toISOString(),
    },
    {
      id: 'post-mendel-field-notes',
      title: 'Patterns of Inheritance: From Monastery Gardens to Data Graphs',
      slug: 'patterns-of-inheritance-from-monastery-gardens-to-data-graphs',
      category: 'Botany',
      excerpt: 'Revisiting Gregor Mendel’s patient record-keeping and why structured observation still underpins modern scientific software.',
      content: `## Disciplined logs unlock unexpected structure

Between 1856 and 1863, Gregor Mendel tended thousands of pea plants in a quiet abbey garden, recording traits across successive generations with remarkable consistency. Long before digital spreadsheets existed, his careful taxonomy revealed simple mathematical ratios hidden inside living variation.

That discipline resonates deeply with modern engineering. Clean document schemas, predictable field names, and consistent timestamps turn scattered observations into searchable archives anyone can explore years later.

## Treating drafts like living specimens

Every essay begins as a rough hypothesis. Writing in plain, structured sections—capturing context, method, and evidence—allows ideas to branch without collapsing under disorganization.

## Why clarity compounds

Whether modeling botanical pedigrees or relational blog comments, thoughtful structure pays dividends every time a new collaborator opens the notebook. Simple rules, faithfully recorded, remain the backbone of durable knowledge.`,
      coverImage: '/src/assets/images/post_botanical_lab_1798640456855.jpg',
      authorId: 'archive-arjun',
      authorName: 'Arjun Krishnan',
      authorBio: 'Computational botanist and open-science archivist.',
      authorAvatar: '',
      readTimeMinutes: 3,
      likes: ['reader-2', 'reader-3', 'reader-7', 'reader-8', 'reader-9'],
      comments: [
        {
          id: 'comment-seed-2',
          authorId: 'archive-maya',
          authorName: 'Dr. Maya Subramanian',
          text: 'Connecting Mendel’s experimental notebooks to schema design is a wonderful framing.',
          createdAt: new Date(now - 4 * day).toISOString(),
        },
      ],
      isArchivedSeed: true,
      createdAt: new Date(now - 5 * day).toISOString(),
      updatedAt: new Date(now - 5 * day).toISOString(),
    },
    {
      id: 'post-multer-uploads',
      title: 'Handling Cover Images Safely with Express and Multer',
      slug: 'handling-cover-images-safely-with-express-and-multer',
      category: 'Engineering',
      excerpt: 'A practical walkthrough of multipart form uploads, MIME allowlisting, random filenames, and clean static delivery on Node.js servers.',
      content: `## Moving beyond JSON payloads

Text-only publishing flows cleanly through standard JSON requests, yet modern journals depend on photographs and diagrams. Handling binary image uploads alongside article titles and excerpts requires multipart form parsing—and Multer remains the clearest middleware for Express.

## Validating before storing

Never trust a filename sent from a browser. A resilient upload pipeline verifies MIME types strictly against an explicit allowlist (JPEG, PNG, WebP, and GIF), caps file size cleanly at 5 MB, and generates unpredictable UUID-based filenames on disk.

## Serving and cleaning up media

Once persisted in a dedicated uploads directory, Express serves images directly to React cards and article headers. Equally important is cleanup: when an author replaces a cover photo or deletes an essay, the server verifies the resolved path sits safely inside the uploads folder before removing the old file.

## Pairing preview with speed

On the client side, FileReader generates an instant local preview the moment an author selects a photograph, keeping the writing flow immediate before the multipart Axios request even leaves the browser.`,
      coverImage: '/src/assets/images/hero_botanical_desk_1798640455709.jpg',
      authorId: 'archive-elena',
      authorName: 'Elena Rostova',
      authorBio: 'Backend engineer specializing in Node.js APIs, security, and media pipelines.',
      authorAvatar: '',
      readTimeMinutes: 4,
      likes: ['reader-1', 'reader-4', 'reader-6'],
      comments: [],
      isArchivedSeed: true,
      createdAt: new Date(now - 7 * day).toISOString(),
      updatedAt: new Date(now - 7 * day).toISOString(),
    },
    {
      id: 'post-editorial-glasshouse',
      title: 'Editorial Typography Under the Conservatory Dome',
      slug: 'editorial-typography-under-the-conservatory-dome',
      category: 'Design',
      excerpt: 'Pairing classical editorial serifs with crisp geometric sans-serifs to bring monograph warmth to technical writing.',
      content: `## Balance between warmth and precision

Technical blogs often default to cold monospace walls that tire the eyes after two paragraphs. Pairing an expressive serif display face like Fraunces for essay headlines with a clean geometric sans-serif like Plus Jakarta Sans for body prose creates immediate contrast and rhythm.

## Keeping metadata quiet

Categories, publication dates, and reading times help readers decide where to begin, yet they should never shout louder than the headline itself. Rendering metadata as quiet inline text separated by delicate dots keeps cards airy and scannable.

## Line length and generous leading

Long-form writing reads most comfortably between 65 and 72 characters per line with generous vertical breathing room. When typography handles the hierarchy gracefully, decorative badges and heavy borders become entirely unnecessary.`,
      coverImage: '/src/assets/images/post_forest_canopy_1798640458961.jpg',
      authorId: 'archive-clara',
      authorName: 'Clara Lindqvist',
      authorBio: 'Architectural writer studying daylight, biophilic libraries, and spatial clarity.',
      authorAvatar: '',
      readTimeMinutes: 3,
      likes: ['reader-3', 'reader-8'],
      comments: [],
      isArchivedSeed: true,
      createdAt: new Date(now - 9 * day).toISOString(),
      updatedAt: new Date(now - 9 * day).toISOString(),
    },
  ];
}

function docToStoredUser(doc: IUserDoc): StoredUser {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    bio: doc.bio || '',
    avatarUrl: doc.avatarUrl || '',
    role: doc.role || 'author',
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
  };
}

function docToStoredPost(doc: IPostDoc): StoredPost {
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    excerpt: doc.excerpt,
    content: doc.content,
    coverImage: doc.coverImage || '',
    authorId: doc.authorId,
    authorName: doc.authorName,
    authorBio: doc.authorBio || '',
    authorAvatar: doc.authorAvatar || '',
    readTimeMinutes: doc.readTimeMinutes || 1,
    likes: Array.isArray(doc.likes) ? [...doc.likes] : [],
    comments: Array.isArray(doc.comments)
      ? doc.comments.map((c) => ({
          id: c.id,
          authorId: c.authorId,
          authorName: c.authorName,
          text: c.text,
          createdAt: c.createdAt,
        }))
      : [],
    isArchivedSeed: Boolean(doc.isArchivedSeed),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
  };
}

async function persistJsonDb(): Promise<void> {
  const snapshot = JSON.stringify(memoryDb, null, 2);
  writeQueue = writeQueue.then(async () => {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    await fs.promises.writeFile(tmpPath, snapshot, 'utf-8');
    await fs.promises.rename(tmpPath, DB_FILE);
  });
  return writeQueue;
}

export async function initDatabase(): Promise<'mongodb' | 'local-document-store'> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      useMongo = true;
      const existingCount = await PostModel.countDocuments();
      if (existingCount === 0) {
        const seeds = buildSeedPosts();
        for (const seed of seeds) {
          await PostModel.create({
            title: seed.title,
            slug: seed.slug,
            category: seed.category,
            excerpt: seed.excerpt,
            content: seed.content,
            coverImage: seed.coverImage,
            authorId: seed.authorId,
            authorName: seed.authorName,
            authorBio: seed.authorBio,
            authorAvatar: seed.authorAvatar,
            readTimeMinutes: seed.readTimeMinutes,
            likes: seed.likes,
            comments: seed.comments,
            isArchivedSeed: true,
          });
        }
      }
      console.log('[db] Connected to MongoDB via Mongoose');
      return 'mongodb';
    } catch (err) {
      console.warn('[db] MongoDB connection unavailable; using persistent local document store.', (err as Error).message);
      useMongo = false;
    }
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = await fs.promises.readFile(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseFileShape>;
      memoryDb = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        posts: Array.isArray(parsed.posts) ? parsed.posts : buildSeedPosts(),
      };
    } catch {
      memoryDb = { users: [], posts: buildSeedPosts() };
      await persistJsonDb();
    }
  } else {
    memoryDb = { users: [], posts: buildSeedPosts() };
    await persistJsonDb();
  }

  console.log('[db] Ready with persistent document store at data/db.json');
  return 'local-document-store';
}

export function getStorageMode(): 'mongodb' | 'local-document-store' {
  return useMongo ? 'mongodb' : 'local-document-store';
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (useMongo) {
    const doc = await UserModel.findOne({ email: normalized });
    return doc ? docToStoredUser(doc) : null;
  }
  return memoryDb.users.find((u) => u.email === normalized) ?? null;
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await UserModel.findById(id);
    return doc ? docToStoredUser(doc) : null;
  }
  return memoryDb.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  bio?: string;
}): Promise<StoredUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (useMongo) {
    const doc = await UserModel.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      bio: input.bio?.trim() ?? '',
      avatarUrl: '',
      role: 'author',
    });
    return docToStoredUser(doc);
  }
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: `usr_${crypto.randomUUID()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    bio: input.bio?.trim() ?? '',
    avatarUrl: '',
    role: 'author',
    createdAt: now,
  };
  memoryDb.users.push(user);
  await persistJsonDb();
  return user;
}

export async function updateUserProfile(
  id: string,
  updates: { name?: string; bio?: string; avatarUrl?: string }
): Promise<StoredUser | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await UserModel.findById(id);
    if (!doc) return null;
    if (updates.name !== undefined) doc.name = updates.name.trim();
    if (updates.bio !== undefined) doc.bio = updates.bio.trim();
    if (updates.avatarUrl !== undefined) doc.avatarUrl = updates.avatarUrl;
    await doc.save();
    await PostModel.updateMany(
      { authorId: id },
      {
        $set: {
          authorName: doc.name,
          authorBio: doc.bio,
          authorAvatar: doc.avatarUrl,
        },
      }
    );
    return docToStoredUser(doc);
  }

  const user = memoryDb.users.find((u) => u.id === id);
  if (!user) return null;
  if (updates.name !== undefined) user.name = updates.name.trim();
  if (updates.bio !== undefined) user.bio = updates.bio.trim();
  if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;

  for (const post of memoryDb.posts) {
    if (post.authorId === id) {
      post.authorName = user.name;
      post.authorBio = user.bio;
      post.authorAvatar = user.avatarUrl;
    }
  }
  await persistJsonDb();
  return user;
}

export async function listPosts(filters: {
  category?: string;
  search?: string;
  authorId?: string;
  sort?: 'newest' | 'popular';
}): Promise<StoredPost[]> {
  let posts: StoredPost[];
  if (useMongo) {
    const query: Record<string, unknown> = {};
    if (filters.category && filters.category !== 'All') {
      query.category = filters.category;
    }
    if (filters.authorId) {
      query.authorId = filters.authorId;
    }
    const docs = await PostModel.find(query).sort({ createdAt: -1 });
    posts = docs.map(docToStoredPost);
  } else {
    posts = [...memoryDb.posts];
    if (filters.category && filters.category !== 'All') {
      posts = posts.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
    }
    if (filters.authorId) {
      posts = posts.filter((p) => p.authorId === filters.authorId);
    }
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (filters.sort === 'popular') {
    posts.sort((a, b) => b.likes.length - a.likes.length || b.createdAt.localeCompare(a.createdAt));
  } else {
    posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return posts;
}

export async function findPostById(id: string): Promise<StoredPost | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await PostModel.findById(id);
    return doc ? docToStoredPost(doc) : null;
  }
  return memoryDb.posts.find((p) => p.id === id) ?? null;
}

export async function createPost(input: {
  title: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: StoredUser;
}): Promise<StoredPost> {
  const slug = slugify(input.title);
  const readTimeMinutes = estimateReadTime(input.content);
  const cleanExcerpt =
    input.excerpt.trim() ||
    input.content
      .replace(/[#>*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180) + (input.content.length > 180 ? '…' : '');

  if (useMongo) {
    const doc = await PostModel.create({
      title: input.title.trim(),
      slug,
      category: input.category,
      excerpt: cleanExcerpt,
      content: input.content.trim(),
      coverImage: input.coverImage,
      authorId: input.author.id,
      authorName: input.author.name,
      authorBio: input.author.bio,
      authorAvatar: input.author.avatarUrl,
      readTimeMinutes,
      likes: [],
      comments: [],
      isArchivedSeed: false,
    });
    return docToStoredPost(doc);
  }

  const now = new Date().toISOString();
  const post: StoredPost = {
    id: `post_${crypto.randomUUID()}`,
    title: input.title.trim(),
    slug,
    category: input.category,
    excerpt: cleanExcerpt,
    content: input.content.trim(),
    coverImage: input.coverImage,
    authorId: input.author.id,
    authorName: input.author.name,
    authorBio: input.author.bio,
    authorAvatar: input.author.avatarUrl,
    readTimeMinutes,
    likes: [],
    comments: [],
    isArchivedSeed: false,
    createdAt: now,
    updatedAt: now,
  };
  memoryDb.posts.unshift(post);
  await persistJsonDb();
  return post;
}

export async function updatePost(
  id: string,
  updates: {
    title?: string;
    category?: string;
    excerpt?: string;
    content?: string;
    coverImage?: string;
  }
): Promise<StoredPost | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await PostModel.findById(id);
    if (!doc) return null;
    if (updates.title !== undefined) {
      doc.title = updates.title.trim();
      doc.slug = slugify(doc.title);
    }
    if (updates.category !== undefined) doc.category = updates.category;
    if (updates.content !== undefined) {
      doc.content = updates.content.trim();
      doc.readTimeMinutes = estimateReadTime(doc.content);
    }
    if (updates.excerpt !== undefined) {
      doc.excerpt = updates.excerpt.trim();
    } else if (updates.content !== undefined && !doc.excerpt) {
      doc.excerpt = doc.content.replace(/\s+/g, ' ').slice(0, 180);
    }
    if (updates.coverImage !== undefined) doc.coverImage = updates.coverImage;
    await doc.save();
    return docToStoredPost(doc);
  }

  const post = memoryDb.posts.find((p) => p.id === id);
  if (!post) return null;
  if (updates.title !== undefined) {
    post.title = updates.title.trim();
    post.slug = slugify(post.title);
  }
  if (updates.category !== undefined) post.category = updates.category;
  if (updates.content !== undefined) {
    post.content = updates.content.trim();
    post.readTimeMinutes = estimateReadTime(post.content);
  }
  if (updates.excerpt !== undefined) {
    post.excerpt = updates.excerpt.trim();
  }
  if (updates.coverImage !== undefined) post.coverImage = updates.coverImage;
  post.updatedAt = new Date().toISOString();
  await persistJsonDb();
  return post;
}

export async function deletePost(id: string): Promise<StoredPost | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await PostModel.findByIdAndDelete(id);
    return doc ? docToStoredPost(doc) : null;
  }

  const index = memoryDb.posts.findIndex((p) => p.id === id);
  if (index === -1) return null;
  const [removed] = memoryDb.posts.splice(index, 1);
  await persistJsonDb();
  return removed;
}

export async function togglePostLike(postId: string, userId: string): Promise<StoredPost | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(postId)) return null;
    const doc = await PostModel.findById(postId);
    if (!doc) return null;
    const exists = doc.likes.includes(userId);
    doc.likes = exists ? doc.likes.filter((id) => id !== userId) : [...doc.likes, userId];
    await doc.save();
    return docToStoredPost(doc);
  }

  const post = memoryDb.posts.find((p) => p.id === postId);
  if (!post) return null;
  const exists = post.likes.includes(userId);
  post.likes = exists ? post.likes.filter((id) => id !== userId) : [...post.likes, userId];
  await persistJsonDb();
  return post;
}

export async function addPostComment(
  postId: string,
  comment: { authorId: string; authorName: string; text: string }
): Promise<StoredPost | null> {
  const newComment: StoredComment = {
    id: `cmt_${crypto.randomUUID()}`,
    authorId: comment.authorId,
    authorName: comment.authorName,
    text: comment.text.trim(),
    createdAt: new Date().toISOString(),
  };

  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(postId)) return null;
    const doc = await PostModel.findById(postId);
    if (!doc) return null;
    doc.comments.push(newComment);
    await doc.save();
    return docToStoredPost(doc);
  }

  const post = memoryDb.posts.find((p) => p.id === postId);
  if (!post) return null;
  post.comments.push(newComment);
  await persistJsonDb();
  return post;
}

export async function removePostComment(
  postId: string,
  commentId: string
): Promise<StoredPost | null> {
  if (useMongo) {
    if (!mongoose.Types.ObjectId.isValid(postId)) return null;
    const doc = await PostModel.findById(postId);
    if (!doc) return null;
    doc.comments = doc.comments.filter((c) => c.id !== commentId);
    await doc.save();
    return docToStoredPost(doc);
  }

  const post = memoryDb.posts.find((p) => p.id === postId);
  if (!post) return null;
  post.comments = post.comments.filter((c) => c.id !== commentId);
  await persistJsonDb();
  return post;
}

export async function getOverviewStats(): Promise<{
  totalPosts: number;
  totalAuthors: number;
  totalCategories: number;
  totalLikes: number;
  storageMode: 'mongodb' | 'local-document-store';
}> {
  const posts = await listPosts({});
  const uniqueAuthors = new Set(posts.map((p) => p.authorId));
  const uniqueCategories = new Set(posts.map((p) => p.category));
  const totalLikes = posts.reduce((sum, p) => sum + p.likes.length, 0);
  return {
    totalPosts: posts.length,
    totalAuthors: uniqueAuthors.size,
    totalCategories: uniqueCategories.size,
    totalLikes,
    storageMode: getStorageMode(),
  };
}
