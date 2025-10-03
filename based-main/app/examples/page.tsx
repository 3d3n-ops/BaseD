"use client";

import Link from "next/link";

export default function Examples() {
  const examples = [
    {
      id: "todo-list",
      title: "Todo List App",
      description: "A complete todo list application built with BasedDB. Features include adding, editing, deleting, and marking todos as complete.",
      features: [
        "Add new todos",
        "Mark todos as complete/incomplete",
        "Edit existing todos",
        "Delete todos",
        "Persistent storage",
        "Real-time updates"
      ],
      tech: ["HTML", "CSS", "JavaScript", "BasedDB"],
      demoUrl: "#",
      codeUrl: "https://github.com/3d3n-ops/based-db/tree/main/examples/todo-list"
    },
    {
      id: "react-template",
      title: "React Template",
      description: "A starter template for building React applications with BasedDB. Includes hooks, context, and best practices.",
      features: [
        "React hooks integration",
        "Context API setup",
        "TypeScript support",
        "Error handling",
        "Loading states",
        "Custom hooks"
      ],
      tech: ["React", "TypeScript", "BasedDB", "Vite"],
      demoUrl: "#",
      codeUrl: "https://github.com/3d3n-ops/based-db/tree/main/examples/react-template"
    },
    {
      id: "html-template",
      title: "HTML Template",
      description: "A vanilla HTML/CSS/JavaScript template showing how to integrate BasedDB in traditional web applications.",
      features: [
        "Vanilla JavaScript",
        "Modern ES6+ features",
        "Responsive design",
        "Form handling",
        "Data validation",
        "Local storage fallback"
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "BasedDB"],
      demoUrl: "#",
      codeUrl: "https://github.com/3d3n-ops/based-db/tree/main/examples/html-template"
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFFAF0] font-mono">
      {/* Header */}
      <header className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-black hover:underline">
            BasedDB
          </Link>
          <nav className="flex gap-4">
            <Link href="/getting-started" className="text-gray-600 hover:text-black">
              Getting Started
            </Link>
            <Link href="/examples" className="text-black font-semibold">
              Examples
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-black mb-4">Examples</h1>
          <p className="text-lg text-gray-700">
            Explore real-world projects built with BasedDB. Each example includes complete source code and documentation.
          </p>
        </div>

        {/* Examples Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {examples.map((example) => (
            <div key={example.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              {/* Project Header */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-black mb-2">{example.title}</h2>
                <p className="text-gray-700 text-sm mb-4">{example.description}</p>
                
                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {example.tech.map((tech) => (
                    <span
                      key={tech}
                      className="bg-[#EBD9B6] text-black px-2 py-1 rounded text-xs font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="p-6">
                <h3 className="text-sm font-semibold text-black mb-3">Features</h3>
                <ul className="space-y-2">
                  {example.features.map((feature, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-700">
                      <span className="text-green-500 mr-2">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="p-6 bg-gray-50 border-t border-gray-200">
                <div className="flex gap-3">
                  <a
                    href={example.demoUrl}
                    className="flex-1 bg-[#EBD9B6] hover:bg-[#D4C4A8] text-black px-4 py-2 rounded text-sm font-mono text-center transition-colors"
                  >
                    Live Demo
                  </a>
                  <a
                    href={example.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-black hover:bg-gray-800 text-white px-4 py-2 rounded text-sm font-mono text-center transition-colors"
                  >
                    View Code
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Resources */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-black mb-6">Additional Resources</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-black mb-3">Community Examples</h3>
              <p className="text-gray-700 mb-4">
                Check out what the community is building with BasedDB. Share your own projects!
              </p>
              <a
                href="https://github.com/3d3n-ops/based-db/discussions"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#EBD9B6] hover:bg-[#D4C4A8] text-black px-4 py-2 rounded text-sm font-mono transition-colors inline-block"
              >
                Community Discussions
              </a>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-black mb-3">Contributing</h3>
              <p className="text-gray-700 mb-4">
                Want to add your own example? We&apos;d love to see what you&apos;re building!
              </p>
              <a
                href="https://github.com/3d3n-ops/based-db/blob/main/CONTRIBUTING.md"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded text-sm font-mono transition-colors inline-block"
              >
                Contribute
              </a>
            </div>
          </div>
        </div>

        {/* Getting Started CTA */}
        <div className="mt-16 bg-[#EBD9B6] rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-black mb-4">Ready to Build?</h2>
          <p className="text-black mb-6">
            Start building your own applications with BasedDB today.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/getting-started"
              className="bg-black text-white px-6 py-3 rounded font-mono text-sm hover:bg-gray-800 transition-colors"
            >
              Get Started
            </Link>
            <a
              href="https://github.com/3d3n-ops/based-db"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-600 text-white px-6 py-3 rounded font-mono text-sm hover:bg-gray-700 transition-colors"
            >
              View on GitHub
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
