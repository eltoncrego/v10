import Home from "@/pages/home";
import { TopoBackground } from "@/components/topo-background";

export default function App() {
  return (
    <main className="mx-auto max-w-[34rem] px-6 pt-[12vh] pb-24">
      <TopoBackground />
      <Home />
    </main>
  );
}
