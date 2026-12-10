import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import ContactSection from "../components/ContactSection";
import { getProfile } from "../lib/content";

export const metadata: Metadata = { title: "Contact" };

export const revalidate = 60;

export default async function ContactPage() {
  const profile = await getProfile();

  return (
    <>
      <SiteNav />

      <main className="flex flex-1 flex-col [&>section]:flex-1">
        <ContactSection profile={profile} asPageTitle withForm />
      </main>

      <SiteFooter />
    </>
  );
}
