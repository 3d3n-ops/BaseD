"use client";

import Link from "next/link";

export default function GettingStarted() {
  return (
    <div className="min-h-screen bg-[#FFFAF0] font-mono">
      {/* Header */}
      <header className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-black hover:underline">
            BasedDB
          </Link>
          <nav className="flex gap-4">
            <Link href="/getting-started" className="text-black font-semibold">
              Getting Started
            </Link>
            <Link href="/examples" className="text-gray-600 hover:text-black">
              Examples
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-4">Getting Started</h1>
          <p className="text-lg text-gray-700">
            Learn how to use BasedDB in your projects with this comprehensive guide.
          </p>
        </div>

        {/* Installation */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Installation</h2>
          <div className="bg-gray-800 text-green-400 p-4 rounded-lg font-mono text-sm mb-4">
            <div>npm install based-db</div>
            <div className="text-gray-400"># or</div>
            <div>yarn add based-db</div>
            <div className="text-gray-400"># or</div>
            <div>pnpm add based-db</div>
          </div>
          <p className="text-gray-700">
            BasedDB is a TypeScript-first library, so you&apos;ll get full type safety out of the box.
          </p>
        </section>

        {/* Basic Setup */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Basic Setup</h2>
          <p className="text-gray-700 mb-4">
            Start by configuring your database with stores and indexes:
          </p>
          <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
            <div className="text-blue-400">import</div> <span className="text-yellow-400">{'{'}</span> BasedDB, BasedDBConfig <span className="text-yellow-400">{'}'}</span> <div className="text-blue-400">from</div> <span className="text-green-400">&apos;based-db&apos;</span>;<br/><br/>
            <div className="text-blue-400">const</div> config: BasedDBConfig = <span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;name: <span className="text-green-400">&apos;MyAppDB&apos;</span>,<br/>
            &nbsp;&nbsp;version: <span className="text-orange-400">1</span>,<br/>
            &nbsp;&nbsp;stores: [<span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;name: <span className="text-green-400">&apos;users&apos;</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;keyPath: <span className="text-green-400">&apos;id&apos;</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;autoIncrement: <span className="text-orange-400">true</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;indexes: [<span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;name: <span className="text-green-400">&apos;email&apos;</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;keyPath: <span className="text-green-400">&apos;email&apos;</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;unique: <span className="text-orange-400">true</span><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-yellow-400">{'}'}</span>]<br/>
            &nbsp;&nbsp;<span className="text-yellow-400">{'}'}</span>]<br/>
            <span className="text-yellow-400">{'}'}</span>;<br/><br/>
            <div className="text-blue-400">const</div> db = <div className="text-blue-400">new</div> BasedDB(config);<br/>
            <div className="text-blue-400">await</div> db.open();
          </div>
        </section>

        {/* CRUD Operations */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">CRUD Operations</h2>
          <p className="text-gray-700 mb-4">
            BasedDB provides simple methods for all basic database operations:
          </p>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Insert Data</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Insert a new user'}</div><br/>
                <div className="text-blue-400">const</div> userId = <div className="text-blue-400">await</div> db.insert(<span className="text-green-400">&apos;users&apos;</span>, <span className="text-yellow-400">{'{'}</span><br/>
                &nbsp;&nbsp;name: <span className="text-green-400">&apos;John Doe&apos;</span>,<br/>
                &nbsp;&nbsp;email: <span className="text-green-400">&apos;john@example.com&apos;</span>,<br/>
                &nbsp;&nbsp;age: <span className="text-orange-400">30</span><br/>
                <span className="text-yellow-400">{'}'}</span>);
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Read Data</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Get a specific user'}</div><br/>
                <div className="text-blue-400">const</div> user = <div className="text-blue-400">await</div> db.get(<span className="text-green-400">&apos;users&apos;</span>, userId);<br/><br/>
                <div className="text-gray-500">{'// Get all users'}</div><br/>
                <div className="text-blue-400">const</div> allUsers = <div className="text-blue-400">await</div> db.getAll(<span className="text-green-400">&apos;users&apos;</span>);
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Update Data</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Update user information'}</div><br/>
                <div className="text-blue-400">await</div> db.update(<span className="text-green-400">&apos;users&apos;</span>, userId, <span className="text-yellow-400">{'{'}</span><br/>
                &nbsp;&nbsp;name: <span className="text-green-400">&apos;Jane Doe&apos;</span>,<br/>
                &nbsp;&nbsp;email: <span className="text-green-400">&apos;jane@example.com&apos;</span>,<br/>
                &nbsp;&nbsp;age: <span className="text-orange-400">31</span><br/>
                <span className="text-yellow-400">{'}'}</span>);
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Delete Data</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Delete a user'}</div><br/>
                <div className="text-blue-400">await</div> db.delete(<span className="text-green-400">&apos;users&apos;</span>, userId);
              </div>
            </div>
          </div>
        </section>

        {/* Advanced Querying */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Advanced Querying</h2>
          <p className="text-gray-700 mb-4">
            BasedDB supports powerful querying with indexes, ranges, and pagination:
          </p>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Query with Index</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Find user by email'}</div><br/>
                <div className="text-blue-400">const</div> users = <div className="text-blue-400">await</div> db.query(<span className="text-green-400">&apos;users&apos;</span>, <span className="text-yellow-400">{'{'}</span><br/>
                &nbsp;&nbsp;index: <span className="text-green-400">&apos;email&apos;</span>,<br/>
                &nbsp;&nbsp;range: IDBKeyRange.only(<span className="text-green-400">&apos;john@example.com&apos;</span>)<br/>
                <span className="text-yellow-400">{'}'}</span>);
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Range Queries</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Find users older than 25'}</div><br/>
                <div className="text-blue-400">const</div> adults = <div className="text-blue-400">await</div> db.query(<span className="text-green-400">&apos;users&apos;</span>, <span className="text-yellow-400">{'{'}</span><br/>
                &nbsp;&nbsp;index: <span className="text-green-400">&apos;age&apos;</span>,<br/>
                &nbsp;&nbsp;range: IDBKeyRange.lowerBound(<span className="text-orange-400">25</span>)<br/>
                <span className="text-yellow-400">{'}'}</span>);
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-black mb-2">Pagination</h3>
              <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <div className="text-gray-500">{'// Get first 10 users'}</div><br/>
                <div className="text-blue-400">const</div> firstPage = <div className="text-blue-400">await</div> db.query(<span className="text-green-400">&apos;users&apos;</span>, <span className="text-yellow-400">{'{'}</span><br/>
                &nbsp;&nbsp;limit: <span className="text-orange-400">10</span>,<br/>
                &nbsp;&nbsp;offset: <span className="text-orange-400">0</span><br/>
                <span className="text-yellow-400">{'}'}</span>);
              </div>
            </div>
          </div>
        </section>

        {/* Transactions */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Transactions</h2>
          <p className="text-gray-700 mb-4">
            Perform multiple operations atomically with transactions:
          </p>
          <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
            <div className="text-gray-500">{'// Create user and their profile in one transaction'}</div><br/>
            <div className="text-blue-400">await</div> db.transaction([<span className="text-green-400">&apos;users&apos;</span>, <span className="text-green-400">&apos;profiles&apos;</span>], (transaction) =&gt; <span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;<div className="text-blue-400">const</div> userStore = transaction.objectStore(<span className="text-green-400">&apos;users&apos;</span>);<br/>
            &nbsp;&nbsp;<div className="text-blue-400">const</div> profileStore = transaction.objectStore(<span className="text-green-400">&apos;profiles&apos;</span>);<br/><br/>
            &nbsp;&nbsp;<div className="text-blue-400">const</div> userId = userStore.add(<span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;name: <span className="text-green-400">&apos;John Doe&apos;</span>,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;email: <span className="text-green-400">&apos;john@example.com&apos;</span><br/>
            &nbsp;&nbsp;<span className="text-yellow-400">{'}'}</span>);<br/><br/>
            &nbsp;&nbsp;profileStore.add(<span className="text-yellow-400">{'{'}</span><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;userId: userId,<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;bio: <span className="text-green-400">&apos;Software developer&apos;</span><br/>
            &nbsp;&nbsp;<span className="text-yellow-400">{'}'}</span>);<br/>
            <span className="text-yellow-400">{'}'}</span>);
          </div>
        </section>

        {/* Event System */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Event System</h2>
          <p className="text-gray-700 mb-4">
            Listen to database events for monitoring and debugging:
          </p>
          <div className="bg-gray-800 text-gray-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
            <div className="text-gray-500">{'// Set up event listeners'}</div><br/>
            db.on(<span className="text-green-400">&apos;opened&apos;</span>, () =&gt; console.log(<span className="text-green-400">&apos;Database opened&apos;</span>));<br/>
            db.on(<span className="text-green-400">&apos;closed&apos;</span>, () =&gt; console.log(<span className="text-green-400">&apos;Database closed&apos;</span>));<br/>
            db.on(<span className="text-green-400">&apos;error&apos;</span>, (error) =&gt; console.error(<span className="text-green-400">&apos;Database error:&apos;</span>, error));<br/>
            db.on(<span className="text-green-400">&apos;upgradeneeded&apos;</span>, (event) =&gt; console.log(<span className="text-green-400">&apos;Database upgrade needed&apos;</span>));
          </div>
        </section>

        {/* Next Steps */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-black mb-4">Next Steps</h2>
          <div className="bg-[#EBD9B6] p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-black mb-3">Ready to build?</h3>
            <p className="text-black mb-4">
              Check out our examples to see BasedDB in action with real projects:
            </p>
            <div className="flex gap-4">
              <Link
                href="/examples"
                className="bg-black text-white px-4 py-2 rounded font-mono text-sm hover:bg-gray-800 transition-colors"
              >
                View Examples
              </Link>
              <a
                href="https://github.com/3d3n-ops/based-db"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-600 text-white px-4 py-2 rounded font-mono text-sm hover:bg-gray-700 transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
