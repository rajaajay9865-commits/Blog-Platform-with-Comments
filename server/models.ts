import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IUserDoc extends Document {
  name: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatarUrl: string;
  role: 'author' | 'editor';
  createdAt: Date;
}

const UserSchema = new Schema<IUserDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
    passwordHash: { type: String, required: true },
    bio: { type: String, default: '', maxlength: 300 },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['author', 'editor'], default: 'author' },
  },
  { timestamps: true }
);

export interface ICommentSubdoc {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface IPostDoc extends Document {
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
  comments: ICommentSubdoc[];
  isArchivedSeed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<ICommentSubdoc>(
  {
    id: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const PostSchema = new Schema<IPostDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, maxlength: 40 },
    excerpt: { type: String, required: true, trim: true, maxlength: 320 },
    content: { type: String, required: true, maxlength: 30000 },
    coverImage: { type: String, default: '' },
    authorId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorBio: { type: String, default: '' },
    authorAvatar: { type: String, default: '' },
    readTimeMinutes: { type: Number, default: 3 },
    likes: { type: [String], default: [] },
    comments: { type: [CommentSchema], default: [] },
    isArchivedSeed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel: Model<IUserDoc> =
  mongoose.models.User || mongoose.model<IUserDoc>('User', UserSchema);

export const PostModel: Model<IPostDoc> =
  mongoose.models.Post || mongoose.model<IPostDoc>('Post', PostSchema);
