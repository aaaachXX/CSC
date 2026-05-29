import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { About } from "@/components/About";

const Overview = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="pt-24">
        <About />
      </main>
      <Footer />
    </div>
  );
};

export default Overview;
