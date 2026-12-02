export const metadata = {
  title: 'Books — 3x Bestselling Author',
  description:
    'Three books on sales and leadership: Addicted to the Process, From Rep to Manager, and More Than a Number: The Modern VP Sales Playbook.',
  alternates: {
    canonical: '/books',
  },
};

const books = [
  {
    title: 'Addicted to the Process',
    subtitle: 'How to Close Transactional Sales with Confidence and Consistency',
    badge: 'Amazon #1 Bestseller',
    coverUrl: '/images/site/61hwutmrvwl._sy466_-1--ce8ce6.jpg',
    amazonLink:
      'https://www.amazon.com/Addicted-Process-Transactional-Confidence-Consistency-ebook/dp/B071SB4FZN',
    audibleLink:
      'https://www.audible.com/pd/Addicted-to-the-Process-Audiobook/B07PB44181',
    description:
      'Drill habits that build real confidence, apply the behavioral model to close deals consistently, and stick to a proven process that compounds over every quarter.',
    bullets: [
      'Drill habits that build your confidence as a salesperson',
      'Use the behavioral model to close deals consistently',
      'Stick to a repeatable process instead of winging calls',
      'Hit milestones that move you toward your real goals',
    ],
  },
  {
    title: 'From Rep to Manager',
    subtitle: 'A Step by Step Guide for Taking the Leap into Sales Leadership',
    badge: 'Sales Management',
    coverUrl: '/images/site/71w-r9r5xfl._sy466_-1--44e2d7.jpg',
    amazonLink:
      'https://www.amazon.com/Rep-Manager-Guide-Taking-Leadership-ebook/dp/B08R6G19LZ',
    audibleLink: null,
    description:
      'If you’ve ever considered transitioning from individual contributor to sales manager, this book walks you through evaluating the move, nailing the interview, and leading from day one.',
    bullets: [
      'Audit your motivations before jumping into management',
      'Position yourself to win the sales manager interview',
      'Build the coaching and operating habits needed on day one',
      'Avoid the early traps that sink first-time managers',
    ],
  },
  {
    title: 'More Than a Number',
    subtitle: 'The Modern VP Sales Playbook',
    badge: 'Executive Leadership',
    coverUrl: '/images/site/61swkeha6ds._sy466_-1--be4845.jpg',
    amazonLink:
      'https://www.amazon.com/More-Than-Number-Modern-Playbook/dp/0998405493/',
    audibleLink: null,
    description:
      'Drawing on decades of building revenue orgs and interviews with top sales leaders, this playbook breaks down how VPs of Sales and founders build durable teams under pressure.',
    bullets: [
      'How Directors prepare for the VP of Sales seat',
      'How VPs survive and thrive in high-stakes quarters',
      'How founders empower their first VP for real growth',
      'Practical frameworks for scaling teams and careers',
    ],
  },
];

export default function BooksPage() {
  const booksJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Books by Scott Leese',
    itemListElement: books.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Book',
        name: `${b.title}: ${b.subtitle}`,
        author: {
          '@type': 'Person',
          name: 'Scott Leese',
          url: 'https://www.scottleese.com/about',
        },
        url: b.amazonLink,
        description: b.description,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(booksJsonLd) }}
      />

      {/* Architectural Hero */}
      <section className="pt-32 pb-16 md:pt-44 md:pb-20 px-6 max-w-4xl mx-auto text-center">
        <p className="text-sm text-[#6b665e] mb-5">3x Bestselling Author</p>
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif tracking-tight mb-6 leading-[1.08] text-[#141413]">
          Books by Scott Leese.
        </h1>
        <p className="text-lg sm:text-xl text-[#3d3a34] max-w-2xl mx-auto leading-relaxed">
          Three practical playbooks for reps, first-time managers, VPs of Sales, and founders building from scratch.
        </p>
      </section>

      {/* Books Showcase */}
      <section className="py-12 px-6 max-w-5xl mx-auto">
        <div className="space-y-8">
          {books.map((book) => (
            <div
              key={book.title}
              className="bg-white rounded-xl border border-[#141413]/[0.09] p-7 md:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="lg:col-span-4 flex justify-center bg-[#f0eee6] rounded-lg p-7">
                <a
                  href={book.amazonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md overflow-hidden shadow-md hover:scale-[1.02] transition-transform"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="max-h-72 w-auto object-contain"
                  />
                </a>
              </div>

              <div className="lg:col-span-8">
                <span className="inline-block px-2.5 py-1 rounded-md bg-[#f0eee6] text-xs font-medium text-[#3d3a34] mb-4">
                  {book.badge}
                </span>
                <h2 className="text-3xl md:text-4xl font-serif text-[#141413] mb-1.5">
                  {book.title}
                </h2>
                <p className="text-sm text-[#6b665e] mb-5">{book.subtitle}</p>
                <p className="text-sm sm:text-base text-[#3d3a34] leading-relaxed mb-6">
                  {book.description}
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-7 text-sm text-[#3d3a34]">
                  {book.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span className="text-[#6b665e]">&bull;</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#141413]/[0.07]">
                  <a
                    href={book.amazonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-sm font-medium transition-colors"
                  >
                    Buy on Amazon &rarr;
                  </a>
                  {book.audibleLink && (
                    <a
                      href={book.audibleLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-2.5 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium transition-colors"
                    >
                      Listen on Audible
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Jeffrey Gitomer Endorsement */}
      <section className="py-24 px-6 max-w-3xl mx-auto text-center">
        <blockquote className="text-2xl md:text-3xl font-serif leading-relaxed text-[#141413] mb-6">
          &ldquo;Buy, read, and implement this book if you&apos;re new to sales, struggling in sales or struggling in life and looking for a success path. Scott has walked the same path he&apos;s writing about. Honest, truthful, and applicable to the real world.&rdquo;
        </blockquote>
        <p className="text-sm text-[#6b665e]">
          Jeffrey Gitomer &middot; Author of The Little Red Book of Selling
        </p>
      </section>

      {/* Bulk Orders */}
      <section className="pb-24 px-6">
        <div className="max-w-4xl mx-auto rounded-xl bg-[#f0eee6] border border-[#141413]/[0.08] p-10 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-serif tracking-tight mb-4 text-[#141413]">
            Bulk orders for your sales team or SKO
          </h2>
          <p className="text-base text-[#3d3a34] leading-relaxed mb-8 max-w-xl mx-auto">
            Want signed or bulk copies for your sales team, SKO keynote, or leadership offsite? Discounted pricing available for 25+ copies.
          </p>
          <a
            href="mailto:scott@scottleeseconsulting.com?subject=Bulk%20Book%20Order"
            className="inline-block px-7 py-3 rounded-lg bg-[#141413] text-[#faf9f5] hover:bg-[#2c2b28] text-sm font-medium transition-colors"
          >
            Inquire About Bulk Orders
          </a>
        </div>
      </section>
    </div>
  );
}
