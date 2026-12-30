import { useEffect, useState } from 'react';
import { FiArrowRight, FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { extractErrorMessage, overviewApi, postsApi } from '../api/client';
import PostCard from '../components/PostCard';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CATEGORIES, type OverviewStats, type Post } from '../types';

const HERO_IMAGE = '/src/assets/images/hero_botanical_desk_1798640455709.jpg';

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState<string>('All');
  const [sort, setSort] = useState<'newest' | 'popular'>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    postsApi
      .list({
        category: category === 'All' ? undefined : category,
        search: searchQuery || undefined,
        sort,
      })
      .then((items) => {
        if (active) setPosts(items);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Could not load journal stories.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, sort, searchQuery]);

  useEffect(() => {
    let active = true;
    overviewApi
      .get()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch(() => {
        // Non-critical overview summary
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...(overview?.categories ?? DEFAULT_CATEGORIES)];
  const showFeatured = !searchQuery && category === 'All' && sort === 'newest' && posts.length > 0;
  const featuredPost = showFeatured ? posts[0] : null;
  const gridPosts = showFeatured ? posts.slice(1) : posts;

  return (
    <div className="bg-white">
      {/* Split-Screen Editorial Hero with soft white-and-green blend */}
      <section className="bg-mendel-hero border-b border-[#D3E3D7]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#15613B] mb-4">
                Science, Engineering &amp; Craft Journal
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#11241A] leading-[1.08] tracking-tight">
                Clear writing built on lasting foundations
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#4A6355] leading-relaxed max-w-xl">
                Mendel Journal is a full-stack MERN publishing space where writers share essays,
                upload original photography, and explore how modern web applications fit together.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#journal-feed"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors whitespace-nowrap"
                >
                  Read the journal
                  <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  to={user ? '/create' : '/guide'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#11241A] bg-white border border-[#C6DACA] rounded-lg hover:bg-[#F2F7F3] transition-colors whitespace-nowrap"
                >
                  {user ? 'Write a new story' : 'Explore MERN guide'}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-[#D3E3D7] bg-[#E8F2EA]">
                <SafeImage
                  src={HERO_IMAGE}
                  alt="Sunlit writer desk overlooking lush green garden foliage"
                  fallbackLabel="Mendel Journal"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width quiet summary row below the hero split */}
          {overview && (
            <div className="mt-12 pt-8 border-t border-[#D3E3D7] grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
                  {overview.totalPosts}
                </p>
                <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Published essays</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
                  {overview.totalAuthors}
                </p>
                <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Contributing authors</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
                  {overview.totalCategories}
                </p>
                <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Editorial topics</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#11241A] tabular-nums">
                  {overview.totalLikes}
                </p>
                <p className="text-xs sm:text-sm text-[#4A6355] mt-1">Reader appreciations</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filterable Journal Feed */}
      <section id="journal-feed" className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#11241A] tracking-tight">
              Latest Essays
            </h2>
            <p className="text-sm text-[#4A6355] mt-1.5">
              Browse research notes, full-stack walkthroughs, and essays on calm design.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <label className="relative block">
              <span className="sr-only">Search essays</span>
              <FiSearch
                className="w-4 h-4 text-[#647C6E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search essays or authors…"
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#F7FBF8] border border-[#D3E3D7] rounded-lg text-[#11241A] placeholder:text-[#6B8275] focus:bg-white focus:border-[#15613B] focus:outline-none transition-colors"
              />
            </label>

            <div
              role="group"
              aria-label="Sort essays"
              className="inline-flex p-1 bg-[#EFF6F0] rounded-lg border border-[#D3E3D7]"
            >
              <button
                type="button"
                onClick={() => setSort('newest')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sort === 'newest'
                    ? 'bg-white text-[#11241A] shadow-xs'
                    : 'text-[#4A6355] hover:text-[#11241A]'
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                onClick={() => setSort('popular')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sort === 'popular'
                    ? 'bg-white text-[#11241A] shadow-xs'
                    : 'text-[#4A6355] hover:text-[#11241A]'
                }`}
              >
                Most liked
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (Interactive Functional Buttons) */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#E6F0E8]"
          role="tablist"
          aria-label="Filter by topic"
        >
          {categories.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#15613B] text-white'
                    : 'text-[#4A6355] hover:bg-[#EFF6F0] hover:text-[#11241A]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-5 bg-[#FDF3F2] border border-[#ECC8C5] rounded-xl text-sm text-[#7A271E] mb-8">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-[#F7FBF8] border border-[#E6F0E8] rounded-2xl overflow-hidden h-[360px]"
              >
                <div className="h-48 bg-[#E8F2EA]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-28 bg-[#DCECE0] rounded" />
                  <div className="h-5 w-4/5 bg-[#DCECE0] rounded" />
                  <div className="h-4 w-full bg-[#E8F2EA] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#F7FBF8] border border-[#D3E3D7] rounded-2xl">
            <h3 className="font-display text-2xl font-semibold text-[#11241A]">
              No matching essays found
            </h3>
            <p className="text-sm text-[#4A6355] mt-2 max-w-md mx-auto">
              Try clearing your search term or selecting another topic, or publish a new essay of your own.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearchInput('');
                setSearchQuery('');
              }}
              className="mt-6 px-4 py-2 text-sm font-medium text-[#15613B] bg-white border border-[#C6DACA] rounded-lg hover:bg-[#EFF6F0] transition-colors"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {featuredPost && <PostCard post={featuredPost} featured />}

            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
                {gridPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Editorial Topics Guide */}
      <section className="bg-mendel-soft border-t border-[#D3E3D7] py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#11241A] tracking-tight">
                What We Publish
              </h2>
              <p className="text-sm sm:text-base text-[#4A6355] mt-2 max-w-xl">
                Five focused editorial tracks spanning full-stack web craft, natural observation,
                and calm spatial design. Select any track to filter the archive.
              </p>
            </div>
            <Link
              to="/about"
              className="text-sm font-medium text-[#15613B] hover:text-[#0F4B2D] transition-colors whitespace-nowrap"
            >
              Meet the editorial board &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              {
                name: 'Tutorial',
                desc: 'Step-by-step MERN guides covering routing, Express APIs, auth, and deployment.',
              },
              {
                name: 'Engineering',
                desc: 'Deep dives on security middleware, Multer file pipelines, and schema hygiene.',
              },
              {
                name: 'Botany',
                desc: 'Scientific field notes connecting natural systems with structured data logs.',
              },
              {
                name: 'Architecture',
                desc: 'Studies of daylight, white plaster, and biophilic rooms built for focus.',
              },
              {
                name: 'Design',
                desc: 'Editorial typography, measured contrast, and clutter-free reading interfaces.',
              },
            ].map((topic) => (
              <button
                key={topic.name}
                type="button"
                onClick={() => {
                  setCategory(topic.name);
                  document.getElementById('journal-feed')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-left bg-white border border-[#D3E3D7] rounded-2xl p-5 hover:border-[#9EBFA6] transition-colors flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#11241A]">
                    {topic.name}
                  </h3>
                  <p className="text-xs text-[#4A6355] mt-2 leading-relaxed">{topic.desc}</p>
                </div>
                <span className="mt-4 text-xs font-medium text-[#15613B]">Browse essays</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Overview Band */}
      <section className="bg-white border-t border-[#D3E3D7] py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl font-semibold text-[#11241A] tracking-tight">
              Built end-to-end on the MERN stack
            </h2>
            <p className="text-base text-[#4A6355] mt-3 leading-relaxed">
              Every workflow inside Mendel Journal demonstrates a core full-stack pattern—from
              client-side routing and Axios calls to protected Express routes and Multer uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#F9FCFA] border border-[#D3E3D7] rounded-2xl p-7">
              <p className="font-display text-lg font-semibold text-[#11241A]">
                01. Authentication &amp; Sessions
              </p>
              <p className="text-sm text-[#4A6355] mt-2.5 leading-relaxed">
                Passwords are hashed with bcrypt, signed with JSON Web Tokens, and persisted across
                reloads using HttpOnly cookies and Express session middleware.
              </p>
            </div>
            <div className="bg-[#F9FCFA] border border-[#D3E3D7] rounded-2xl p-7">
              <p className="font-display text-lg font-semibold text-[#11241A]">
                02. Full CRUD Publishing
              </p>
              <p className="text-sm text-[#4A6355] mt-2.5 leading-relaxed">
                Create, edit, read, and delete essays with author ownership checks, threaded reader
                comments, instant likes, and category filtering via Axios.
              </p>
            </div>
            <div className="bg-[#F9FCFA] border border-[#D3E3D7] rounded-2xl p-7">
              <p className="font-display text-lg font-semibold text-[#11241A]">
                03. Multer Media Uploads
              </p>
              <p className="text-sm text-[#4A6355] mt-2.5 leading-relaxed">
                Upload cover photography and author portraits directly to the server with MIME
                validation, randomized filenames, and safe disk cleanup on update.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
            >
              Read API &amp; stack docs
              <FiArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#11241A] bg-white border border-[#C6DACA] rounded-lg hover:bg-[#F2F7F3] transition-colors"
            >
              About Mendel Journal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
