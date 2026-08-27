import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Problems from './pages/Problems'
import Revisit from './pages/Revisit'
import { useHandle } from './useHandle'

function navClass({ isActive }: { isActive: boolean }) {
  return `px-3 py-1.5 rounded-md text-sm transition ${
    isActive ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
  }`
}

function App() {
  const { handle, setHandle } = useHandle()

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 sticky top-0 bg-[#0b0e14]/90 backdrop-blur z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <span className="text-xl font-semibold tracking-tight text-white">
            <span className="text-emerald-400">up</span>solve
          </span>
          <nav className="flex gap-1">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/problems" className={navClass}>
              Problems
            </NavLink>
            <NavLink to="/revisit" className={navClass}>
              Revisit
            </NavLink>
          </nav>
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="cf handle"
            className="bg-white/5 border border-white/10 rounded-md px-3 py-1.5 text-sm w-36 text-gray-200 focus:outline-none focus:border-emerald-400/50"
          />
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<Dashboard handle={handle} />} />
          <Route path="/problems" element={<Problems handle={handle} />} />
          <Route path="/revisit" element={<Revisit handle={handle} />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
