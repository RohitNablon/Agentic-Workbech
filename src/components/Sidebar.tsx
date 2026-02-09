import { useState } from 'react'
import { Home, Database, Settings, User, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

interface SidebarProps {
    collapsed: boolean
    onToggle: () => void
}

const Sidebar = ({ collapsed, onToggle }: SidebarProps) => {
    const location = useLocation()

    const navItems = [
        { icon: Home, label: 'Dashboard', path: '/' },
        { icon: Database, label: 'Repositories', path: '/repositories' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ]

    return (
        <div className={`fixed left-0 top-0 h-screen glass-panel border-r border-white/10 flex flex-col transition-all duration-300 ${collapsed ? 'w-20' : 'w-80'}`}>
            {/* Logo */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className={`overflow-hidden transition-all duration-300 flex items-center gap-3 ${collapsed ? 'w-0 opacity-0' : 'w-full opacity-100'}`}>
                    <img src="/assets/nablon-logo.png" alt="Nablon Logo" className="h-8 object-contain" />
                    <span className="text-sm font-bold text-primary whitespace-nowrap">Nablon Agentic Workbench</span>
                </div>
                <button
                    onClick={onToggle}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
                >
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = location.pathname === item.path
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            title={item.label}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                ? 'bg-primary/20 text-primary border border-primary/30'
                                : 'hover:bg-white/5 text-gray-300 hover:text-white'
                                } ${collapsed ? 'justify-center' : ''}`}
                        >
                            <Icon size={20} className="flex-shrink-0" />
                            <span className={`font-medium whitespace-nowrap transition-all duration-300 ${collapsed ? 'w-0 opacity-0 hidden' : 'opacity-100'}`}>
                                {item.label}
                            </span>
                        </Link>
                    )
                })}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-white/10">
                <div className={`flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 cursor-pointer transition-colors ${collapsed ? 'justify-center' : ''}`}>
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <User size={20} className="text-primary" />
                    </div>
                    <div className={`overflow-hidden transition-all duration-300 ${collapsed ? 'w-0 opacity-0 hidden' : 'opacity-100'}`}>
                        <p className="text-sm font-medium whitespace-nowrap">Ravindra Patil</p>
                        <p className="text-xs text-gray-400 whitespace-nowrap">rp@nablon.ai</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sidebar
