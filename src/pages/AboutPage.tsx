import { useEffect, useState } from 'react';
import { FiArrowRight, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { postsApi } from '../api/client';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import type { Post } from '../types';

const PAVILION_IMAGE = '/src/assets/images/post_green_architecture_1798640458236.jpg';
const LAB_IMAGE = '/src/assets/images/post_botanical_lab_1798640456855.jpg';

const EDITORIAL_TEAM = [
  {
    name: 'Dr. Maya Subramanian',
    initials: 'MS',
    role: 'Editor-in-Chief · Systems Architecture',
    bio: 'Systems engineer and technical editor focused on full-stack TypeScript patterns, API boundaries, and resilient publishing workflows.',
  },
  {
    name: 'Clara Lindqvist',
    initials: 'CL',
    role: 'Senior Editor · Architecture & Design',
    bio: 'Architectural researcher studying daylight, biophilic reading rooms, and typographic calm across digital publications.',
  },
  {
    name: 'Arjun Krishnan',
    initials: 'AK',
    role: 'Science Editor · Botany & Data',
    bio: 'Computational botanist and open-science archivist documenting structured observation from classical notebooks to graph databases.',
  },
  {
    name: 'Elena Rostova',
    initials: 'ER',
    role: 'Backend Lead · Security & Media',
    bio: 'Node.js engineer specializing in authentication middleware, Multer upload pipelines, and clean operational tooling.',
  },
];

const PUBLISHING_STAGES = [
  {
    number: '01',
    title: 'Research & Structured Drafting',
    description:
      'Authors write directly inside the Mendel studio using clean section headings, automatic reading-time calculation, and concise summaries designed for effortless scanning.',
  },
  {
    number: '02',
    title: 'Original Photography & Attribution',
    description:
      'Cover photographs and author portraits upload directly to the server through Multer with strict file-type validation, randomized filenames, and safe disk cleanup.',
  },
  {
    number: '03',
    title: 'Authenticated Ownership & Discussion',
    description:
      'Every essay is bound to its author account using bcrypt hashing and signed JWT sessions. Readers can appreciate stories, contribute thoughtful responses, and revisit an enduring archive.',
  },
];

const FAQS = [
  {
    question: 'Why is this publication named Mendel Journal?',
    answer:
      'It is named after Gregor Mendel, whose disciplined garden notebooks between 1856 and 1863 turned patient, structured observation into foundational genetics. The journal honors that same spirit of clarity, consistency, and white-and-green botanical calm in software and scientific writing.',
  },
  {
    question: 'How does the MERN stack power this website?',
    answer:
      'The React frontend communicates via Axios and client-side routing with an Express.js and Node.js backend. Mongoose schemas model users, essays, and comments, automatically connecting to MongoDB when MONGODB_URI is configured or using a built-in persistent local document store so everything works out of the box.',
  },
  {
    question: 'How are accounts and sessions kept secure?',
    answer:
      'Passwords are salted and hashed with bcrypt before persistence. Signed JSON Web Tokens are issued alongside HttpOnly cookies and Express session middleware, while mutating routes enforce CSRF checks and ownership verification so only an author can edit or delete their own stories.',
  },
  {
    question: 'What image formats are supported for essay covers?',
    answer:
      'Authors can upload JPEG, PNG, WebP, or GIF images up to 5 MB via the Multer upload pipeline. Files are stored securely under randomized names on the server and automatically removed if replaced or when an essay is deleted.',
  },
  {
    question: 'Can anyone register and publish an essay?',
    answer:
      'Yes. Create an author account on the registration page to unlock the writing studio, author profile settings, story management dashboard, likes, and reader comment threads.',
  },
];

export default function AboutPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    postsApi
      .list({ sort: 'newest' })
      .then(setPosts)
      .catch(() => {});
  }, []);

  const countByAuthor = (name: string) => posts.filter((p) => p.authorName === name).length;

  return (
    <div className="bg-white">
      {/* Editorial Header */}
      <section className="bg-mendel-hero border-b border-[#D3E3D7] py-14 lg:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#15613B] mb-4">About Mendel Journal</p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#11241A] leading-[1.08] tracking-tight">
                A calm publication for engineering and scientific inquiry
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#4A6355] leading-relaxed">
                Mendel Journal brings together full-stack software tutorials, botanical observation,
                and architectural thinking inside one focused, ad-free reading and publishing
                environment built on the MERN stack.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={user ? '/create' : '/register'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors"
                >
                  {user ? 'Write an essay' : 'Become an author'}
                  <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#11241A] bg-white border border-[#C6DACA] rounded-lg hover:bg-[#F2F7F3] transition-colors"
                >
                  Technical architecture
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#D3E3D7] bg-[#E8F2EA]">
                <SafeImage
                  src={PAVILION_IMAGE}
                  alt="Sunlit biophilic white pavilion surrounded by green gardens"
                  fallbackLabel="Mendel Pavilion"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Heritage */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-[#11241A] leading-tight">
              Why we built a quieter kind of technical journal
            </h2>
            <p className="mt-4 text-sm text-[#647C6E] leading-relaxed">
              Inspired by Gregor Mendel&apos;s methodical records in Brno, every detail of this site
              prioritizes legibility, data integrity, and distraction-free reading.
            </p>
            <div className="mt-8 rounded-2xl overflow-hidden border border-[#D3E3D7] aspect-[4/3] bg-[#EAF3EC]">
              <SafeImage
                src={LAB_IMAGE}
                alt="Botanical laboratory greenhouse bench with seedlings and glass jars"
                fallbackLabel="Field Observations"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6 text-[16px] text-[#2B4335] leading-[1.78]">
            <p>
              Most developer blogs bury useful ideas beneath aggressive pop-ups, cluttered sidebars,
              and ephemeral code snippets that break within months. Mendel Journal takes a different
              approach: pairing rigorous full-stack implementation with the calm pacing of an
              independent monograph.
            </p>
            <p>
              Every capability you read about in our MERN stack guide runs live right inside this
              application. Authentication, ownership-protected editing, server-side file storage,
              and comment moderation are not theoretical diagrams—they are active workflows you can
              inspect and test firsthand.
            </p>
            <p>
              Our palette balances crisp white paper surfaces with whisper-soft sage greens and
              deep forest ink, reducing glare during long technical reads while keeping headlines,
              data tables, and photography sharp and welcoming.
            </p>

            <div className="pt-6 border-t border-[#D3E3D7] grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <p className="font-display text-lg font-semibold text-[#11241A]">Open Craft</p>
                <p className="text-sm text-[#4A6355] mt-1">
                  Transparent architecture documented from database model to React component.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#11241A]">Reader First</p>
                <p className="text-sm text-[#4A6355] mt-1">
                  Comfortable 65–72 character reading lines with zero ads or tracking clutter.
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#11241A]">Real Ownership</p>
                <p className="text-sm text-[#4A6355] mt-1">
                  Authors retain complete control to revise, replace media, or remove essays anytime.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Publishing Workflow */}
      <section className="bg-mendel-soft border-y border-[#D3E3D7] py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl font-semibold text-[#11241A]">
              Editorial &amp; Publishing Process
            </h2>
            <p className="mt-3 text-base text-[#4A6355] leading-relaxed">
              From initial outline to published essay, every piece moves through three clear stages
              backed by our Express API.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {PUBLISHING_STAGES.map((stage) => (
              <div
                key={stage.number}
                className="bg-white border border-[#D3E3D7] rounded-2xl p-7"
              >
                <p className="font-mono text-xs font-medium text-[#15613B] mb-3 tabular-nums">
                  Stage {stage.number}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#11241A]">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm text-[#4A6355] leading-relaxed">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contributing Authors & Editorial Board */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl font-semibold text-[#11241A]">
            Editorial Board &amp; Contributors
          </h2>
          <p className="mt-3 text-base text-[#4A6355]">
            Meet the engineers, architects, and researchers shaping our founding essays.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {EDITORIAL_TEAM.map((member) => {
            const count = countByAuthor(member.name);
            return (
              <div
                key={member.name}
                className="bg-[#F9FCFA] border border-[#D3E3D7] rounded-2xl p-7 flex items-start gap-5"
              >
                <div className="w-14 h-14 rounded-full bg-[#DCECE0] text-[#113D27] font-display text-lg font-semibold flex items-center justify-center shrink-0">
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#11241A]">
                      {member.name}
                    </h3>
                    {count > 0 && (
                      <span className="text-xs text-[#647C6E] tabular-nums">
                        {count} {count === 1 ? 'essay' : 'essays'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#15613B] mt-1">{member.role}</p>
                  <p className="text-sm text-[#4A6355] mt-3 leading-relaxed">{member.bio}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="bg-mendel-soft border-t border-[#D3E3D7] py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <h2 className="font-display text-3xl font-semibold text-[#11241A]">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-[#4A6355]">
              Practical details on publishing, security, image storage, and database configuration.
            </p>
          </div>

          <div className="bg-white border border-[#D3E3D7] rounded-2xl divide-y divide-[#E6F0E8] overflow-hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F7FBF8] transition-colors"
                  >
                    <span className="font-display text-lg font-semibold text-[#11241A]">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <FiChevronUp className="w-5 h-5 text-[#15613B] shrink-0" aria-hidden="true" />
                    ) : (
                      <FiChevronDown className="w-5 h-5 text-[#647C6E] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-[#4A6355] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 bg-white border border-[#D3E3D7] rounded-2xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#11241A]">
                Ready to contribute your first essay?
              </h3>
              <p className="text-sm text-[#4A6355] mt-1">
                Register an author profile in seconds or explore the REST API documentation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={user ? '/create' : '/register'}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#15613B] rounded-lg hover:bg-[#0F4B2D] transition-colors whitespace-nowrap"
              >
                {user ? 'Write Story' : 'Create Account'}
              </Link>
              <Link
                to="/guide"
                className="px-4 py-2.5 text-sm font-medium text-[#11241A] bg-[#F2F7F3] border border-[#C6DACA] rounded-lg hover:bg-[#E8F2EA] transition-colors whitespace-nowrap"
              >
                View MERN Guide
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
