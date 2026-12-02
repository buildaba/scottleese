import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center bg-[#faf9f5] px-6 text-center text-[#141413]">
      <p className="text-sm text-[#6b665e] mb-3">Page not found</p>
      <h1 className="text-6xl font-serif tracking-tight text-[#141413]">
        404
      </h1>
      <p className="mt-4 text-lg text-[#3d3a34]">
        This page doesn&apos;t exist. Here&apos;s where to head instead:
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5 max-w-lg">
        {[
          { label: "Home", href: "/" },
          { label: "Advisory", href: "/advisory" },
          { label: "Case Studies", href: "/case-studies" },
          { label: "Writing", href: "/blog" },
          { label: "Events", href: "/events" },
          { label: "Speaking", href: "/speaking" },
          { label: "Recruiting", href: "/talent" },
          { label: "Invest", href: "/invest" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-lg border border-[#141413]/12 bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#f0eee6]"
          >
            {link.label}
          </Link>
        ))}
      </div>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-lg bg-[#141413] px-6 py-3 text-sm font-medium text-[#faf9f5] transition-colors hover:bg-[#2c2b28]"
      >
        Go Home
      </Link>
    </main>
  );
}
