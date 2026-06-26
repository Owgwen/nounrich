import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import SearchSection from "@/components/SearchSection";
import Categories from "@/components/Categories";
import FeaturedTools from "@/components/FeaturedTools";
import Stats from "@/components/Stats";
import Showcase from "@/components/Showcase";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <SearchSection />
        <Categories />
        <FeaturedTools />
        <Stats />
        <Showcase />
      </main>
      <Footer />
    </>
  );
}
