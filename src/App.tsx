import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import EvaluationPage from './pages/EvaluationPage'
import RepositoriesPage from './pages/RepositoriesPage'
import SettingsPage from './pages/SettingsPage'
import Sidebar from './components/Sidebar'
import Header from './components/Header'

function App() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

    return (
        <div className="min-h-screen flex">
            <Sidebar
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            />
            <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'ml-20' : 'ml-80'}`}>
                <Header />
                <main className="flex-1 p-8">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/repositories" element={<RepositoriesPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/evaluation/:runId" element={<EvaluationPage />} />
                    </Routes>
                </main>
            </div>
        </div>
    )
}

export default App
