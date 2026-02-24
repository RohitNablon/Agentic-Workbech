import { useState } from 'react'
import { Settings as SettingsIcon, Bell, Shield, Key, Save, Github, ToggleLeft, ToggleRight, AlertTriangle, Eye, EyeOff, Copy, Check } from 'lucide-react'

const SettingsPage = () => {
    const [notifications, setNotifications] = useState({
        email: true,
        slack: false,
        prComments: true,
    })

    const [thresholds, setThresholds] = useState({
        faithfulness: 85,
        safety: 95,
        toolAccuracy: 90,
    })

    const [showApiKey, setShowApiKey] = useState(false)
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        navigator.clipboard.writeText("sk-eval-9v83n49v8349nv93nav934v")
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const SettingSection = ({ icon: Icon, title, children }: any) => (
        <div className="glass-panel p-8 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-700 ease-in-out pointer-events-none blur-2xl" />
            <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center text-primary shadow-lg">
                    <Icon size={24} />
                </div>
                <h2 className="text-2xl font-bold">{title}</h2>
            </div>
            {children}
        </div>
    )

    const Toggle = ({ active, onClick }: { active: boolean; onClick: () => void }) => (
        <button
            onClick={onClick}
            className={`text-2xl transition-colors ${active ? 'text-primary' : 'text-gray-600'}`}
        >
            {active ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
        </button>
    )

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-10 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Settings
                    </h1>
                    <p className="text-gray-400 mt-2 text-lg">
                        Configure global preferences and integrations
                    </p>
                </div>
                <button className="flex items-center gap-2 px-8 py-3 rounded-lg bg-primary hover:bg-primary/80 text-black font-bold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 active:scale-95">
                    <Save size={20} />
                    Save Changes
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* GitHub Connection */}
                <div className="lg:col-span-2">
                    <SettingSection icon={Github} title="GitHub Integration">
                        <div className="flex flex-col md:flex-row items-center justify-between p-6 rounded-2xl bg-black/20 border border-white/5 gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center">
                                    <Github size={32} />
                                </div>
                                <div>
                                    <p className="font-bold text-lg">Connected Account</p>
                                    <p className="text-gray-400">github.com/nablon-corp</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                                        <span className="text-xs font-semibold text-success uppercase tracking-wider">Sync Active</span>
                                    </div>
                                </div>
                            </div>
                            <button className="px-6 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 hover:text-error border border-white/10 transition-all text-sm font-semibold">
                                Disconnect
                            </button>
                        </div>
                    </SettingSection>
                </div>

                {/* Notification Settings */}
                <SettingSection icon={Bell} title="Notifications">
                    <div className="space-y-4">
                        {[
                            { key: 'email', label: 'Email Reports', desc: 'Weekly summaries & alerts' },
                            { key: 'slack', label: 'Slack Webhooks', desc: 'Real-time event streaming' },
                            { key: 'prComments', label: 'PR Automated Comments', desc: 'Post results on Pull Requests' },
                        ].map((item) => (
                            <div key={item.key} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors group/item">
                                <div>
                                    <p className="font-semibold group-hover/item:text-white transition-colors">{item.label}</p>
                                    <p className="text-sm text-gray-500">{item.desc}</p>
                                </div>
                                <Toggle
                                    active={notifications[item.key as keyof typeof notifications]}
                                    onClick={() => setNotifications({
                                        ...notifications,
                                        [item.key]: !notifications[item.key as keyof typeof notifications]
                                    })}
                                />
                            </div>
                        ))}
                    </div>
                </SettingSection>

                {/* Quality Thresholds */}
                <SettingSection icon={Shield} title="Quality Gates">
                    <div className="space-y-8">
                        {[
                            { key: 'faithfulness', label: 'Faithfulness', color: 'primary' },
                            { key: 'safety', label: 'Safety Check', color: 'error' },
                            { key: 'toolAccuracy', label: 'Tool Usage', color: 'warning' },
                        ].map((item) => (
                            <div key={item.key} className="group/slider">
                                <div className="flex items-center justify-between mb-4">
                                    <label className="font-semibold text-sm uppercase tracking-wider text-gray-400 group-hover/slider:text-white transition-colors">{item.label}</label>
                                    <span className={`text-xl font-bold font-mono ${item.color === 'error' ? 'text-error' : item.color === 'warning' ? 'text-warning' : 'text-primary'
                                        }`}>
                                        {thresholds[item.key as keyof typeof thresholds]}%
                                    </span>
                                </div>
                                <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className={`absolute top-0 left-0 h-full rounded-full transition-all duration-300 ${item.color === 'error' ? 'bg-error' : item.color === 'warning' ? 'bg-warning' : 'bg-primary'
                                            }`}
                                        style={{ width: `${thresholds[item.key as keyof typeof thresholds]}%` }}
                                    />
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={thresholds[item.key as keyof typeof thresholds]}
                                    onChange={(e) => setThresholds({
                                        ...thresholds,
                                        [item.key]: parseInt(e.target.value)
                                    })}
                                    className="w-full absolute opacity-0 cursor-pointer -mt-2 h-6"
                                />
                            </div>
                        ))}
                    </div>
                </SettingSection>

                {/* API Keys */}
                <div className="lg:col-span-2">
                    <SettingSection icon={Key} title="API & Security">
                        <div className="p-6 rounded-xl bg-warning/5 border border-warning/10 mb-6 flex items-start gap-4">
                            <AlertTriangle className="text-warning flex-shrink-0" />
                            <div>
                                <h4 className="font-bold text-warning mb-1">Production Warning</h4>
                                <p className="text-sm text-gray-400 leading-relaxed">
                                    Regenerating the API key will immediately invalidate all existing connections in your CI/CD pipelines. Proceed with caution.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex-1 relative group/input">
                                <input
                                    type={showApiKey ? "text" : "password"}
                                    value="sk-eval-9v83n49v8349nv93nav934v"
                                    readOnly
                                    className="w-full pl-4 pr-32 py-4 rounded-xl bg-black/40 border border-white/10 font-mono text-gray-300 focus:outline-none focus:border-primary/50 transition-colors tracking-widest"
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                    <button
                                        onClick={() => setShowApiKey(!showApiKey)}
                                        className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                                        title={showApiKey ? "Hide API Key" : "Show API Key"}
                                    >
                                        {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                    <div className="w-px h-6 bg-white/10 mx-1" />
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all hover:text-primary"
                                    >
                                        {copied ? (
                                            <>
                                                <Check size={14} className="text-success" />
                                                <span className="text-success">Copied</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy size={14} />
                                                <span>Copy</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <button className="px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 hover:text-white transition-colors font-semibold whitespace-nowrap">
                                Regenerate Key
                            </button>
                        </div>
                    </SettingSection>
                </div>

                {/* Developer Tools */}
                <div className="lg:col-span-2">
                    <SettingSection icon={SettingsIcon} title="Developer Tools">
                        <div className="flex flex-col md:flex-row items-center justify-between p-6 rounded-2xl bg-error/5 border border-error/10 gap-6">
                            <div>
                                <p className="font-bold text-lg text-error">Reset Demo Data</p>
                                <p className="text-gray-400">Clear all local storage data and restore default mock repositories and runs.</p>
                            </div>
                            <button
                                onClick={() => {
                                    if (confirm('Are you sure you want to reset all data? This will clear your custom repositories and runs.')) {
                                        localStorage.removeItem('guardian_repositories');
                                        localStorage.removeItem('guardian_runs');
                                        window.location.href = '/';
                                    }
                                }}
                                className="px-6 py-3 rounded-xl bg-error/10 hover:bg-error text-error hover:text-white border border-error/20 transition-all font-bold"
                            >
                                Reset to Defaults
                            </button>
                        </div>
                    </SettingSection>
                </div>
            </div>
        </div>
    )
}

export default SettingsPage
