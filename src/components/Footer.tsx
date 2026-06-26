import { ArrowUpRight } from "lucide-react";

const columns = [
  {
    title: "Explore",
    links: ["Spectrum", "Categories", "Tools", "Trending", "New Releases"],
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Press"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Cookies", "Licenses"],
  },
  {
    title: "Social",
    links: ["Twitter / X", "GitHub", "Discord", "YouTube"],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#050505] border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <span className="text-white font-light tracking-[0.15em] text-sm uppercase">
              NOUNRICH
            </span>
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
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-white/70 hover:text-white transition-colors duration-300 font-light"
                    >
                      {link}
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
