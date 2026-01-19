import { ScissorsLineDashed } from "lucide-react";
import React from "react";
import RemoveBgPage from "./removebg";

const App = () => {
  return (
    <main className="bg-black text-white min-h-screen">

      {/* Header */}
      <header className="flex items-center justify-between py-3 px-7 bg-black border-b border-white/10">
        <ScissorsLineDashed className="text-gray-300 size-6" />

      </header>

      {/* Body */}
      <section className="w-full max-w-5xl mx-auto mt-10 px-4">
        <RemoveBgPage />
      </section>

    </main>
  );
};

export default App;
