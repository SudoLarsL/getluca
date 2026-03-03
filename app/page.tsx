import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white">
      <div className="text-center space-y-6 px-4">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center">
            <span className="text-2xl font-bold">L</span>
          </div>
          <h1 className="text-4xl font-bold">Luca</h1>
        </div>
        <p className="text-xl text-zinc-400 max-w-md">
          AI-platform voor accountantskantoren. Automatisch facturen verwerken, 
          klanten beheren, maandoverzichten genereren.
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Link 
            href="/dashboard"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-medium transition-colors"
          >
            Open Dashboard
          </Link>
          <Link 
            href="/setup"
            className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg font-medium transition-colors"
          >
            Kantoor aanmaken
          </Link>
        </div>
        <p className="text-zinc-600 text-sm pt-4">
          Demo versie — geen inloggen vereist
        </p>
      </div>
    </div>
  )
}
