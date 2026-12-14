import { existsSync } from "node:fs";
import { join } from "node:path";
import About from "@/components/About";
import Approach from "@/components/Approach";
import Capabilities from "@/components/Capabilities";
import Contact from "@/components/Contact";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CurriculumVitae from "@/components/CurriculumVitae";
import Process from "@/components/Process";
import Work from "@/components/Work";

const cvPath = "/muhammad-hadi-cv.pdf";

export default function Home() {
  const hasCv = existsSync(join(process.cwd(), "public", cvPath.slice(1)));
  return (
    <>
      <Header hasCv={hasCv} />
      <main id="main-content">
        <Hero hasCv={hasCv} />
        <Work />
        <Capabilities />
        <Approach />
        <Process />
        <About />
        <FAQ />
        {hasCv && <CurriculumVitae href={cvPath} />}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
