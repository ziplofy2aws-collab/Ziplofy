"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";

/* Brand icons (lucide removed them) — stroke-style, 24×24 */
const brandIcon = (children: React.ReactNode) => {
  const Icon = ({ className }: { className?: string }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
  Icon.displayName = "BrandIcon";
  return Icon;
};

const InstagramIcon = brandIcon(
  <>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </>
);

const LinkedinIcon = brandIcon(
  <>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </>
);

const FacebookIcon = brandIcon(
  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
);

const XIcon = brandIcon(
  <path d="M4 4l7.5 9.5L4.5 20h2.6l5.6-5.2L16.8 20H20l-7.8-9.9L19.3 4h-2.6l-5 4.7L8.2 4H4z" />
);

const YoutubeIcon = brandIcon(
  <>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </>
);

const SOCIALS = [
  { name: "Instagram", href: "#", Icon: InstagramIcon },
  { name: "LinkedIn", href: "#", Icon: LinkedinIcon },
  { name: "Facebook", href: "#", Icon: FacebookIcon },
  { name: "X (Twitter)", href: "#", Icon: XIcon },
  { name: "YouTube", href: "#", Icon: YoutubeIcon },
];

export const Footer: React.FC = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
    }
  };

  return (
    <footer className="bg-white border-t border-[#E6E4DB] text-[#111827] pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E6E4DB]">
          
          {/* Column 1: Brand Info & Newsletter (Col span 4) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Official CODIIC full logo with text */}
            <div className="flex items-center gap-3">
              <Image
                src="/codiic-logo-tm.svg"
                alt="CODIIC — All your business. One connected platform."
                width={160}
                height={23}
                className="h-auto max-w-full object-contain"
              />
            </div>

            <p className="text-sm text-[#4B5563] leading-relaxed max-w-sm">
              All your business. One connected platform. Build websites, manage customer relationships, organize sales pipelines, and automate everyday workflows.
            </p>


            {/* Newsletter Subscription */}
            <div className="pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#111827] mb-2">
                Stay updated with CODIIC releases
              </div>
              {newsletterSubscribed ? (
                <div className="p-3 bg-[#F1F0EA] border border-[#064E3B]/20 rounded-xl text-xs text-[#043B2C] flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#064E3B]" />
                  <span>Thank you for subscribing! We&apos;ll keep you posted.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your work email"
                    required
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-[#E4E2D8] focus:border-[#064E3B] focus:outline-none bg-[#F7F7F2]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors shadow-xs"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>

            {/* Social links */}
            <div className="pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#111827] mb-2.5">
                Follow us
              </div>
              <div className="flex items-center gap-2">
                {SOCIALS.map(({ name, href, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    aria-label={`CODIIC on ${name}`}
                    className="w-9 h-9 rounded-xl bg-[#F7F7F2] border border-[#E4E2D8] flex items-center justify-center text-[#4B5563] hover:bg-[#064E3B] hover:border-[#064E3B] hover:text-white hover:-translate-y-0.5 transition-all duration-200 shadow-xs"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Platform Links (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5563]">
              <li>
                <a href="#website-builder" className="hover:text-[#043B2C] transition-colors">
                  Storefront Builder
                </a>
              </li>
              <li>
                <a href="#crm" className="hover:text-[#043B2C] transition-colors">
                  Customer CRM
                </a>
              </li>
              <li>
                <a href="#pipeline" className="hover:text-[#043B2C] transition-colors">
                  Sales Pipeline
                </a>
              </li>
              <li>
                <a href="#automation" className="hover:text-[#043B2C] transition-colors">
                  Workflow Automation
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-[#043B2C] transition-colors">
                  Business Operations
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-[#043B2C] transition-colors">
                  Analytics & Reports
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Solutions
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5563]">
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  Real Estate
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  Retail & eCommerce
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  Marketing Agencies
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  IT & Software Services
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  Education & EdTech
                </a>
              </li>
              <li>
                <a href="#industries" className="hover:text-[#043B2C] transition-colors">
                  All 12 Industries
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Resources
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5563]">
              <li>
                <a href="#showcase" className="hover:text-[#043B2C] transition-colors">
                  Operational Playbooks
                </a>
              </li>
              <li>
                <a href="#integrations" className="hover:text-[#043B2C] transition-colors">
                  Integrations Directory
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[#043B2C] transition-colors">
                  Pricing Plans
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#043B2C] transition-colors">
                  Quickstart Guides
                </a>
              </li>
              <li>
                <a href="#integrations" className="hover:text-[#043B2C] transition-colors">
                  API & Webhooks
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal & Trust (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Company & Legal
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5563]">
              <li>
                <a href="#capabilities" className="hover:text-[#043B2C] transition-colors">
                  About CODIIC
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[#043B2C] transition-colors">
                  Contact Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#043B2C] transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#043B2C] transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#043B2C] transition-colors">
                  Security & Compliance
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Hinglish Tag */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4B5563]">
          <div>
            © 2026 ThineLine Technology Private Limited. All rights reserved.{" "}
            <span className="text-[#9CA3AF]">CODIIC is a product of ThineLine Technology.</span>
          </div>

          <div className="flex items-center gap-2 text-[#111827] font-medium bg-[#F7F7F2] px-3.5 py-1.5 rounded-full border border-[#E4E2D8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]" />
            <span>Ek platform, poora business.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Cloud Infrastructure</span>
            <span>•</span>
            <span>Built for High Performance</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
