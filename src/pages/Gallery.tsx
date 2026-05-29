import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";

const GalleryPage = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="pt-24">
        <Gallery />
      </main>
      <Footer />
    </div>
  );
};

export default GalleryPage;
