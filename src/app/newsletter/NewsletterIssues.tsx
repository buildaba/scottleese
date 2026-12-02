import Link from 'next/link';
import { ALL_ARTICLES } from '@/data/articles';

export default function NewsletterIssues() {
  const recentIssues = ALL_ARTICLES.slice(0, 6);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recentIssues.map((issue, idx) => {
          const issueNumber = ALL_ARTICLES.length - idx;
          return (
            <Link
              key={issue.slug}
              href={`/blog/${issue.slug}`}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between group hover:border-[#141413]/25 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6b665e] mb-4">
                  <span className="font-medium text-[#3d3a34]">Issue #{issueNumber}</span>
                  <span>{issue.date}</span>
                </div>
                <h3 className="text-xl font-serif text-[#141413] mb-3 leading-snug group-hover:underline underline-offset-4 decoration-[#141413]/25">
                  {issue.title}
                </h3>
                <p className="text-sm text-[#3d3a34] leading-relaxed mb-6 line-clamp-3">
                  {issue.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between text-xs">
                <span className="text-[#6b665e]">{issue.readTime}</span>
                <span className="text-[#3d3a34] group-hover:text-[#141413] font-medium transition-colors">
                  Read &rarr;
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/blog"
          className="inline-block px-6 py-3 rounded-lg bg-white border border-[#141413]/15 hover:border-[#141413]/35 hover:bg-[#f0eee6] text-[#141413] text-sm font-medium transition-colors"
        >
          Browse all {ALL_ARTICLES.length} published essays &rarr;
        </Link>
      </div>
    </div>
  );
}
