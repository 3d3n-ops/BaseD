"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFAF0] font-mono">
      {/* Header */}
      <header className="p-6">
        <h1 className="text-2xl font-bold text-black">BasedDB</h1>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center px-6 py-12">
        {/* Headline */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
            The CHAD of client-side databases.
          </h2>
          <div className="text-sm text-black">
            <p>Forget verbose IndexedDB APIs, BasedDb keeps it simple, fast</p>
            <p className="ml-4">and giga-chad. Local first, cloud ready, always based.</p>
          </div>
        </div>

        {/* Demo Placeholder */}
        <div className="w-full max-w-4xl mb-8">
          <div className="bg-[#EBD9B6] h-64 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="bg-gray-300 w-32 h-20 flex items-center justify-center text-gray-600 font-mono rounded mb-4 mx-auto">
                📹 Demo Video
              </div>
              <p className="text-sm text-black">Interactive demo coming soon</p>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/getting-started"
            className="bg-[#EBD9B6] hover:bg-[#D4C4A8] text-black px-6 py-3 rounded-lg font-mono text-sm transition-colors shadow-sm"
          >
            Get started
          </Link>
          <Link
            href="/examples"
            className="bg-[#EBD9B6] hover:bg-[#D4C4A8] text-black px-6 py-3 rounded-lg font-mono text-sm transition-colors shadow-sm"
          >
            Examples
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-6 right-6 text-sm text-gray-500">
        <a
          href="https://github.com/3d3n-ops/based-db"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Github
        </a>
        {" * Made for developers like "}
        <a
          href="https://www.linkedin.com/in/eden-etuk/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          me
        </a>
      </footer>
    </div>
  );
}
