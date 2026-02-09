import { Github, Bell } from 'lucide-react'

const Header = () => {
    return (
        <header className="h-16 glass-panel border-b border-white/10 flex items-center justify-between px-8">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-400">Dashboard</span>
                <span className="text-gray-600">/</span>
                <span className="text-white font-medium">Overview</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
                {/* GitHub Status */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-success/10 border border-success/30">
                    <Github size={16} className="text-success" />
                    <span className="text-xs font-medium text-success">Connected</span>
                </div>

                {/* Notifications */}
                <button className="w-10 h-10 rounded-lg hover:bg-white/5 flex items-center justify-center transition-colors relative">
                    <Bell size={20} className="text-gray-300" />
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error"></span>
                </button>
            </div>
        </header>
    )
}

export default Header
