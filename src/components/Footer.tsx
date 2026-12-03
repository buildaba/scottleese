'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const isStandaloneBrief = pathname?.startsWith('/brief');
  const isPaidFunnel = pathname?.startsWith('/audit');

  if (isStandaloneBrief) {
    return null;
  }

  if (isPaidFunnel) {
    return (
      <footer className="bg-[#faf9f5] border-t border-[#141413]/[0.09] py-10">
        <div className="container mx-auto px-6 max-w-3xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#6b665e]">
          <span>&copy; {new Date().getFullYear()} Scott Leese Consulting, LLC.</span>
          <div className="flex items-center gap-4">
            <a
              href="mailto:scott@scottleeseconsulting.com"
              className="hover:text-[#141413] transition-colors"
            >
              scott@scottleeseconsulting.com
            </a>
            <span>&middot;</span>
            <Link href="/privacy-policy" className="hover:text-[#141413] transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#faf9f5] border-t border-[#141413]/[0.09] pt-20 pb-12">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-xl font-serif font-medium tracking-tight mb-4 text-[#111111] hover:opacity-80 transition-opacity"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/scott-avatar.jpg"
                alt="Scott Leese"
                className="w-9 h-9 rounded-full object-cover ring-1 ring-black/10 shrink-0"
              />
              <span>Scott Leese</span>
            </Link>
            <p className="text-[#111111]/60 text-sm mb-5 max-w-xs font-light leading-relaxed">
              Strategic GTM &amp; RevOps advisor to 200+ startups, 12 unicorns, and 15 exits.
            </p>
            <a
              href="mailto:scott@scottleeseconsulting.com"
              className="text-[#111111] hover:opacity-70 text-sm font-medium underline underline-offset-4 decoration-black/25 transition-opacity"
            >
              scott@scottleeseconsulting.com
            </a>
          </div>

          <div>
            <h3 className="font-medium text-[#111111]/45 mb-5 text-xs tracking-wide">Work</h3>
            <ul className="flex flex-col gap-3.5">
              <li><Link href="/advisory" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Advisory &amp; RevOps</Link></li>
              <li><Link href="/case-studies" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Client Case Studies</Link></li>
              <li><Link href="/talent" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Recruiting</Link></li>
              <li><Link href="/speaking" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Speaking &amp; SKOs</Link></li>
              <li><Link href="/events" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Surf &amp; Sales Events</Link></li>
              <li><Link href="/invest" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Milos Ventures</Link></li>
              <li><Link href="/about" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">About</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium text-[#111111]/45 mb-5 text-xs tracking-wide">Writing &amp; Media</h3>
            <ul className="flex flex-col gap-3.5">
              <li><Link href="/blog" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Field Notes (153 Essays)</Link></li>
              <li><Link href="/newsletter" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">The Leese Effect</Link></li>
              <li><Link href="/podcast" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Podcasts</Link></li>
              <li><Link href="/books" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Books</Link></li>
              <li><Link href="/media" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Media &amp; Sponsorships</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium text-[#111111]/45 mb-5 text-xs tracking-wide">Connect</h3>
            <ul className="flex flex-col gap-3.5">
              <li><a href="https://www.linkedin.com/in/scottleese/" target="_blank" rel="noopener noreferrer" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">LinkedIn</a></li>
              <li><a href="https://www.instagram.com/thescottleese" target="_blank" rel="noopener noreferrer" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">Instagram</a></li>
              <li><a href="https://www.tiktok.com/@therealscottleese" target="_blank" rel="noopener noreferrer" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">TikTok</a></li>
              <li><a href="https://www.youtube.com/@thescottleese" target="_blank" rel="noopener noreferrer" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">YouTube</a></li>
              <li><a href="https://x.com/thescottleese" target="_blank" rel="noopener noreferrer" className="text-[#111111]/70 hover:text-[#111111] transition-colors text-sm">X</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-black/[0.08] flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#111111]/45">
            <span>&copy; {new Date().getFullYear()} Scott Leese Consulting, LLC.</span>
            <span>&middot;</span>
            <Link href="/privacy-policy" className="hover:text-[#111111] transition-colors">
              Privacy Policy
            </Link>
          </div>
          <Link
            href="/admin"
            className="text-[#111111]/35 hover:text-[#111111] text-xs transition-colors"
          >
            Admin &rarr;
          </Link>
        </div>
      </div>
    </footer>
  );
}
