import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FaEnvelope,
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaTelegramPlane,
} from "react-icons/fa";
import { ArrowRight, Sparkle } from "lucide-react";
import type { ProfileView } from "../lib/content";
import { siteLocation } from "../data";
import ContactForm from "./ContactForm";

type ContactRow = { label: string; href?: string; Icon: IconType };

function stripProtocol(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

function buildRows(profile: ProfileView): ContactRow[] {
  const rows: (ContactRow | null)[] = [
    profile.email
      ? { label: profile.email, href: `mailto:${profile.email}`, Icon: FaEnvelope }
      : null,
    profile.github ? { label: stripProtocol(profile.github), href: profile.github, Icon: FaGithub } : null,
    profile.linkedin ? { label: stripProtocol(profile.linkedin), href: profile.linkedin, Icon: FaLinkedinIn } : null,
    profile.telegram ? { label: stripProtocol(profile.telegram), href: profile.telegram, Icon: FaTelegramPlane } : null,
    profile.facebook ? { label: stripProtocol(profile.facebook), href: profile.facebook, Icon: FaFacebookF } : null,
    profile.instagram ? { label: stripProtocol(profile.instagram), href: profile.instagram, Icon: FaInstagram } : null,
    { label: siteLocation, Icon: FaMapMarkerAlt },
  ];

  return rows.filter((row): row is ContactRow => row !== null);
}

// Decorative: a request/response pair, a nod to backend work.
function ApiCard({ profile }: { profile: ProfileView }) {
  return (
    <div aria-hidden="true" className="relative">
      <div className="hero-glow absolute -inset-10" />
      <div className="relative border border-white/10 bg-coal/90 font-mono text-[0.72rem] leading-6 shadow-2xl shadow-black">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-blood" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="ml-3 text-smoke">api.phearom.dev</span>
        </div>
        <div className="space-y-3 p-5">
          <p>
            <span className="text-blood">POST</span>{" "}
            <span className="text-bone">/v1/projects</span>
          </p>
          <p className="text-emerald-400">201 Created</p>
          <pre className="whitespace-pre-wrap text-smoke">
{`{
  "developer": "${profile.name}",
  "role": "${profile.headline}",
  "status": "available",
  "response_time": "fast"
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default function ContactSection({
  profile,
  id,
  asPageTitle = false,
  withForm = false,
}: {
  profile: ProfileView;
  id?: string;
  asPageTitle?: boolean;
  withForm?: boolean;
}) {
  const Heading = asPageTitle ? "h1" : "h2";
  const rows = buildRows(profile);

  return (
    <section id={id} className="scroll-mt-20 overflow-hidden border-t border-white/10 bg-gradient-to-b from-coal to-night">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Heading className="flex items-start gap-3 font-display text-5xl uppercase leading-[0.95] md:text-6xl">
            <span>
              Let’s work
              <br />
              together
            </span>
            <Sparkle size={22} className="mt-3 shrink-0 fill-blood text-blood" aria-hidden="true" />
          </Heading>
          <p className="mt-6 max-w-sm text-smoke">
            I’m open to new projects and collaborations. Let’s build something
            reliable that drives real results.
          </p>

          {withForm ? null : (
            <Link
              href="/contact"
              className="group mt-10 inline-flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.16em] text-blood"
            >
              <span className="flex size-11 items-center justify-center rounded-full border border-blood transition-colors group-hover:bg-blood group-hover:text-white">
                <ArrowRight size={18} aria-hidden="true" />
              </span>
              Send me a message
            </Link>
          )}
        </div>

        <ul className="lg:col-span-4">
          {rows.map(({ label, href, Icon }) => {
            const content = (
              <>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-blood/70 text-blood transition-colors group-hover:bg-blood group-hover:text-white">
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 break-words">{label}</span>
              </>
            );

            return (
              <li key={label} className="border-b border-white/10 first:border-t">
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="group flex items-center gap-5 py-4 text-sm hover:text-white"
                  >
                    {content}
                  </a>
                ) : (
                  <p className="group flex items-center gap-5 py-4 text-sm">{content}</p>
                )}
              </li>
            );
          })}
        </ul>

        <div className="lg:col-span-4">
          {withForm ? <ContactForm /> : <ApiCard profile={profile} />}
        </div>
      </div>
    </section>
  );
}
