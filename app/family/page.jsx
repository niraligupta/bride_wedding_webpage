import Link from "next/link";
import FamilyGrid from "@/components/FamilyGrid";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { wedding } from "@/lib/wedding";

export const metadata = { title: `${wedding.brideFirst}’s family` };

export default function FamilyPage() {
  return (
    <>
      <Nav />
      <main className="family-page">
        <header>
          <h1 className="title">{wedding.brideFirst}&rsquo;s family</h1>
          <p>We can&rsquo;t wait to celebrate with you!</p>
        </header>
        <div className="wrap">
          <FamilyGrid />
          <Link className="button solid family-link" href="/#family">Back to invitation</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
