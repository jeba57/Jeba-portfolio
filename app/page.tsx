import { Contact } from "@/components/Contact";
import { Contributions } from "@/components/Contributions";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { GravityGrid } from "@/components/GravityGrid";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";

export default function Home() {
  return (
    <>
      <GravityGrid />
      <Header />
      <main className="w" id="main">
        <Hero />
        <hr className="dash" />
        <Contributions />
        <hr className="dash" />
        <Projects />
        <hr className="dash" />
        <Skills />
        <hr className="dash" />
        <Experience />
        <hr className="dash" />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
