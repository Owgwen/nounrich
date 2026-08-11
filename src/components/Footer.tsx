"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface FooterLink {
  name: string;
  href: string;
  external: boolean;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const columns: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { name: "Spectrum", href: "/", external: false },
      { name: "Categories", href: "#categories", external: false },
      { name: "Tools", href: "/tools", external: false },
      { name: "Trending", href: "/tools", external: false },
      { name: "New Releases", href: "/tools", external: false },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "#about", external: false },
      { name: "Blog", href: "#", external: false },
      { name: "Careers", href: "#", external: false },
      { name: "Press", href: "#", external: false },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy", href: "#", external: false },
      { name: "Terms", href: "#", external: false },
      { name: "Cookies", href: "#", external: false },
      { name: "Licenses", href: "#", external: false },
    ],
  },
  {
    title: "Social",
    links: [
      { name: "Twitter / X", href: "https://twitter.com", external: true },
      { name: "GitHub", href: "https://github.com", external: true },
      { name: "Discord", href: "https://discord.com", external: true },
      { name: "YouTube", href: "https://youtube.com", external: true },
    ],
  },
];

export default function Footer() {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, external?: boolean) => {
    if (external) return;
    if (href.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <footer id="about" className="bg-[#050505] border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-white font-light tracking-[0.15em] text-sm uppercase hover:opacity-70 transition-opacity">
              NOUNRICH
            </Link>
            <p className="text-[#9A9A9A] text-sm font-light mt-3 leading-relaxed">
              A curated universe of the extraordinary.
            </p>
            <a
              href="mailto:hello@nounrich.works"
              className="inline-flex items-center gap-1.5 text-xs text-[#9A9A9A] hover:text-white transition-colors duration-300 mt-4 tracking-wide"
            >
              hello@nounrich.works
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          {/* Columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[10px] tracking-[0.2em] uppercase text-[#9A9A9A] mb-5">
                {col.title}
              </h4>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href, link.external)}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="text-sm text-white/70 hover:text-white transition-colors duration-300 font-light"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[rgba(255,255,255,0.04)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-[#9A9A9A] font-light">
            &copy; {new Date().getFullYear()} NOUNRICH. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#9A9A9A]">
              Made with precision
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}