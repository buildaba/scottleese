'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLiveSocialReach } from '@/hooks/useLiveSocialReach';

export default function Navigation() {
  const pathname = usePathname();
  const social = useLiveSocialReach();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const isStandaloneBrief = pathname?.startsWith('/brief');
  const isPaidFunnel = pathname?.startsWith('/audit');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isStandaloneBrief) {
    return null;
  }

  const primaryLinks = [
    { name: 'Advisory', href: '/advisory' },
    { name: 'Case Studies', href: '/case-studies' },
    { name: 'Writing', href: '/blog' },
    { name: 'Events', href: '/events' },
  ];

  const moreLinks = [
    { name: 'About Scott & JM', href: '/about', sub: 'Origin story, team & ventures' },
    { name: 'Recruiting', href: '/talent', sub: 'Curated GTM talent network & search' },
    { name: 'Speaking & SKOs', href: '/speaking', sub: 'Keynotes on sales, grit & modern GTM' },
    { name: 'Milos Ventures', href: '/invest', sub: 'AI, robotics, defense & energy syndicate' },
    { name: 'The Leese Effect', href: '/newsletter', sub: `Weekly Thursday newsletter (${social.newsletter}+)` },
    { name: 'Podcasts', href: '/podcast', sub: "What's Your Story? & 100+ guest shows" },
    { name: 'Books', href: '/books', sub: '3x Amazon bestselling sales books' },
    { name: 'Media & Sponsorships', href: '/media', sub: `${social.totalPlus} B2B creator partnerships` },
  ];

  if (isPaidFunnel) {
    const isConfirmed = pathname?.startsWith('/audit/confirmed');
    return (
      <div
        className={`fixed top-0 left-0 right-0 w-full z-50 transition-colors duration-300 print:hidden ${
          isScrolled
            ? 'bg-[#faf9f5]/95 backdrop-blur-md border-b border-[#141413]/[0.09]'
            : 'bg-[#faf9f5]/90 backdrop-blur-xs border-b border-[#141413]/[0.06]'
        }`}
      >
        <nav className="mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 max-w-4xl">
          <div className="inline-flex items-center gap-2.5 sm:gap-3 text-base sm:text-lg font-serif font-medium tracking-tight text-[#141413] min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/scott-avatar.jpg"
              alt="Scott Leese"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
            />
            <span className="truncate">
              Scott Leese<span className="hidden sm:inline"> Consulting</span>
            </span>
          </div>

          {isConfirmed ? (
            <Link
              href="/"
              className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors shrink-0 whitespace-nowrap"
            >
              scottleese.com &rarr;
            </Link>
          ) : (
            <a
              href="#talk"
              className="bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors shrink-0 whitespace-nowrap"
            >
              <span className="sm:hidden">Book 20 Min &darr;</span>
              <span className="hidden sm:inline">Book 20-Min Call &darr;</span>
            </a>
          )}
        </nav>
      </div>
    );
  }

  return (
    <div
      className={`fixed top-0 w-full z-50 transition-colors duration-300 ${
        isScrolled
          ? 'bg-[#faf9f5]/95 backdrop-blur-md border-b border-[#141413]/[0.09]'
          : 'bg-[#faf9f5]/85 backdrop-blur-xs border-b border-transparent'
      }`}
    >
      <nav className="container mx-auto px-6 py-4 flex items-center justify-between max-w-6xl">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-xl font-serif font-medium tracking-tight text-[#141413] hover:opacity-80 transition-opacity shrink-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/scott-avatar.jpg"
            alt="Scott Leese"
            className="w-8 h-8 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
          />
          <span>Scott Leese</span>
        </Link>

        {/* Crisp Desktop Nav — 5 items + tailored CTA */}
        <div className="hidden lg:flex items-center gap-8">
          <ul className="flex items-center gap-7">
            {primaryLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== '/' && pathname?.startsWith(link.href + '/'));
              return (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className={`text-sm transition-colors tracking-tight ${
                      isActive
                        ? 'text-[#141413] font-medium'
                        : 'text-[#6b665e] hover:text-[#141413] font-normal'
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}

            {/* More Dropdown */}
            <li
              className="relative"
              onMouseEnter={() => setIsMoreOpen(true)}
              onMouseLeave={() => setIsMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsMoreOpen((prev) => !prev)}
                className="text-sm text-[#6b665e] hover:text-[#141413] transition-colors font-normal tracking-tight flex items-center gap-1 py-2 cursor-pointer"
              >
                <span>More</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isMoreOpen ? 'rotate-180 text-[#141413]' : 'text-[#6b665e]/70'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isMoreOpen && (
                <div className="absolute right-0 top-full pt-2 w-80 z-50">
                  <div className="bg-white rounded-lg border border-[#141413]/10 shadow-[0_8px_28px_rgba(20,20,19,0.08)] p-1.5">
                    {moreLinks.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMoreOpen(false)}
                        className="block px-3 py-2.5 rounded-md hover:bg-[#f0eee6] transition-colors group"
                      >
                        <div className="text-sm font-medium text-[#141413] flex items-center justify-between">
                          <span>{item.name}</span>
                          <span className="text-xs text-[#6b665e] opacity-0 group-hover:opacity-100 transition-opacity">
                            &rarr;
                          </span>
                        </div>
                        <div className="text-xs text-[#6b665e] mt-0.5">
                          {item.sub}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          </ul>

          <Link
            href="/advisory#contact"
            className="bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            Work With Me
          </Link>
        </div>

        {/* Mobile / Tablet Hamburger */}
        <button
          className="lg:hidden text-[#141413] p-2 rounded-md hover:bg-[#141413]/5 transition-colors cursor-pointer"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle mobile menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 7h16M4 17h16"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Menu Panel */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full max-h-[calc(100dvh-72px)] overflow-y-auto bg-[#faf9f5] border-b border-[#141413]/10 px-6 py-6 flex flex-col gap-6 shadow-lg">
          <div>
            <div className="text-xs font-medium text-[#6b665e] mb-2">Main</div>
            <ul className="space-y-1">
              {primaryLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-base font-medium text-[#141413] hover:bg-[#f0eee6] px-3 py-2.5 rounded-md block transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-xs font-medium text-[#6b665e] mb-2">More</div>
            <ul className="space-y-1">
              {moreLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-base font-normal text-[#3d3a34] hover:text-[#141413] hover:bg-[#f0eee6] px-3 py-2 rounded-md block transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/advisory#contact"
            className="bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] px-6 py-3 rounded-lg font-medium text-center text-sm transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Work With Me
          </Link>
        </div>
      )}
    </div>
  );
}
