"use client";

import { useState } from "react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Support");

  const tabs = [
    { id: "Demo", label: "Demo", bgColor: "bg-[#EBD9B6]" },
    { id: "Get started", label: "Get started", bgColor: "bg-[#EBD9B6]" },
    { id: "Projects", label: "Projects", bgColor: "bg-[#EBD9B6]" },
    { id: "Support", label: "Support", bgColor: "bg-[#B2A896]" },
    { id: "Docs", label: "Docs", bgColor: "bg-[#B2A896]" },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "Demo":
        return (
          <div className="flex items-center justify-center h-full">
            <div className="bg-gray-300 w-64 h-36 flex items-center justify-center text-gray-600 font-mono">
              Video Placeholder
            </div>
          </div>
        );
      case "Get started":
        return (
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Get Started with BasedDB</h3>
            <p className="text-sm">Installation and quick start guide coming soon...</p>
          </div>
        );
      case "Projects":
        return (
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Projects</h3>
            <p className="text-sm">See what&apos;s being built with BasedDB...</p>
          </div>
        );
      case "Support":
        return (
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <p className="text-sm">Get help and support for BasedDB...</p>
          </div>
        );
      case "Docs":
        return (
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Documentation</h3>
            <p className="text-sm">Complete API reference and guides...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFAF0] font-mono">
      {/* Header */}
      <header className="p-6">
        <h1 className="text-2xl font-bold text-black">BasedDB</h1>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center px-6 py-12">
        {/* Headline */}
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
            The CHAD of client-side databases.
          </h2>
          <div className="text-sm text-black">
            <p>Forget verbose IndexedDB APIs, BasedDb keeps it simple, fast</p>
            <p className="ml-4">and giga-chad. Local first, cloud ready, always based.</p>
          </div>
        </div>

        {/* Tab Component */}
        <div className="w-full max-w-4xl bg-white shadow-lg overflow-hidden">
          <div className="flex">
            {/* Tab Selector */}
            <div className="w-48 bg-gray-100">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full p-4 text-left text-sm font-mono text-black hover:bg-gray-200 transition-colors ${
                    activeTab === tab.id ? tab.bgColor : ""
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-[#EBD9B6] min-h-[400px]">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-6 right-6 text-sm text-black">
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
