import React, { useState, useEffect } from 'react'

import { Database, ExternalLink, GitBranch, Clock, CheckCircle, Search, MoreVertical, X, Folder, FileCode, Settings, Play, ChevronRight, Save, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { mockRepositories } from '../mockData'

interface Repository {
    id: string;
    name: string;
    status: 'active' | 'idle';
    lastEvaluation: string;
}

// Mock file structure for repos
const mockFileStructure = [
    {
        name: '.github', type: 'folder', children: [
            {
                name: 'workflows', type: 'folder', children: [
                    { name: 'guardian-eval.yml', type: 'file' },
                    { name: 'ci.yml', type: 'file' },
                ]
            },
            { name: 'CODEOWNERS', type: 'file' },
        ]
    },
    {
        name: 'src', type: 'folder', children: [
            {
                name: 'agent', type: 'folder', children: [
                    { name: '__init__.py', type: 'file' },
                    { name: 'core.py', type: 'file' },
                    { name: 'memory.py', type: 'file' },
                    { name: 'planner.py', type: 'file' },
                ]
            },
            {
                name: 'tools', type: 'folder', children: [
                    { name: '__init__.py', type: 'file' },
                    { name: 'search.py', type: 'file' },
                    { name: 'database.py', type: 'file' },
                    { name: 'api_client.py', type: 'file' },
                ]
            },
            {
                name: 'prompts', type: 'folder', children: [
                    { name: 'system.txt', type: 'file' },
                    { name: 'react_template.txt', type: 'file' },
                    { name: 'safety_guardrails.txt', type: 'file' },
                ]
            },
            {
                name: 'models', type: 'folder', children: [
                    { name: 'schemas.py', type: 'file' },
                    { name: 'embeddings.py', type: 'file' },
                ]
            },
            { name: 'main.py', type: 'file' },
            { name: 'config.py', type: 'file' },
        ]
    },
    {
        name: 'tests', type: 'folder', children: [
            {
                name: 'unit', type: 'folder', children: [
                    { name: 'test_agent.py', type: 'file' },
                    { name: 'test_tools.py', type: 'file' },
                    { name: 'test_memory.py', type: 'file' },
                ]
            },
            {
                name: 'integration', type: 'folder', children: [
                    { name: 'test_e2e.py', type: 'file' },
                    { name: 'test_api.py', type: 'file' },
                ]
            },
            {
                name: 'fixtures', type: 'folder', children: [
                    { name: 'mock_responses.json', type: 'file' },
                    { name: 'golden_set.jsonl', type: 'file' },
                ]
            },
            { name: 'conftest.py', type: 'file' },
        ]
    },
    {
        name: 'eval', type: 'folder', children: [
            {
                name: 'datasets', type: 'folder', children: [
                    { name: 'golden_qa.jsonl', type: 'file' },
                    { name: 'red_team.jsonl', type: 'file' },
                    { name: 'prod_sample.jsonl', type: 'file' },
                ]
            },
            {
                name: 'results', type: 'folder', children: [
                    { name: 'latest_run.json', type: 'file' },
                ]
            },
        ]
    },
    {
        name: 'docs', type: 'folder', children: [
            { name: 'architecture.md', type: 'file' },
            { name: 'deployment.md', type: 'file' },
            { name: 'api-reference.md', type: 'file' },
        ]
    },
    { name: '.guardian.yaml', type: 'file' },
    { name: 'pyproject.toml', type: 'file' },
    { name: 'requirements.txt', type: 'file' },
    { name: 'Dockerfile', type: 'file' },
    { name: 'README.md', type: 'file' },
    { name: '.env.example', type: 'file' },
]

// Mock available repos from GitHub
const mockAvailableRepos = [
    { name: 'sales-assistant-agent', private: false, stars: 45, language: 'Python' },
    { name: 'code-review-bot', private: true, stars: 12, language: 'TypeScript' },
    { name: 'data-pipeline-orchestrator', private: false, stars: 89, language: 'Python' },
    { name: 'customer-insights-ai', private: true, stars: 23, language: 'Python' },
    { name: 'document-analyzer', private: false, stars: 156, language: 'Python' },
]

const RepositoriesPage = () => {
    const [repositories, setRepositories] = useState<Repository[]>(() => {
        const saved = localStorage.getItem('guardian_repositories')
        return saved ? JSON.parse(saved) : mockRepositories
    })

    // Persistence
    useEffect(() => {
        localStorage.setItem('guardian_repositories', JSON.stringify(repositories))
    }, [repositories])

    const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null)
    const [showRepoModal, setShowRepoModal] = useState(false)
    const [showConfigModal, setShowConfigModal] = useState(false)
    const [showAddRepoModal, setShowAddRepoModal] = useState(false)
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src']))

    // Add repo wizard state
    const [wizardStep, setWizardStep] = useState(1)
    const [isConnecting, setIsConnecting] = useState(false)
    const [isGithubConnected, setIsGithubConnected] = useState(false)
    const [selectedNewRepo, setSelectedNewRepo] = useState<string | null>(null)
    const [onboardingProgress, setOnboardingProgress] = useState(0)
    const [onboardingStep, setOnboardingStep] = useState('')
    const [newRepoConfig, setNewRepoConfig] = useState({
        autoEval: true,
        prComments: true,
        safetyBlocking: true,
    })

    // unused vars to satisfy tsc
    console.log(mockAvailableRepos, showAddRepoModal, wizardStep, isConnecting, isGithubConnected, selectedNewRepo, onboardingProgress, onboardingStep, newRepoConfig, setNewRepoConfig)

    // Run Evaluation State
    const [isScheduling, setIsScheduling] = useState(false)
    const [scheduleSuccess, setScheduleSuccess] = useState(false)

    const handleRunEvaluation = () => {
        if (!selectedRepo) return

        setIsScheduling(true)

        // Simulate network delay
        setTimeout(() => {
            const savedRuns = localStorage.getItem('guardian_runs')
            const currentRuns = savedRuns ? JSON.parse(savedRuns) : []

            const now = new Date()
            const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
            const commitId = Math.random().toString(36).substring(2, 9)

            const newRun = {
                id: String(currentRuns.length + 1),
                commitId: commitId,
                date: dateStr,
                status: 'scheduled',
                healthScore: 0,
                branch: 'main',
                repoName: selectedRepo.name,
                startTime: Date.now()
            }

            const updatedRuns = [newRun, ...currentRuns]
            localStorage.setItem('guardian_runs', JSON.stringify(updatedRuns))

            setIsScheduling(false)
            setScheduleSuccess(true)

            // Reset success state after a delay
            setTimeout(() => setScheduleSuccess(false), 3000)
        }, 1500)
    }


    const [config, setConfig] = useState({
        autoEval: true,
        prComments: true,
        safetyBlocking: true,
        evalFrequency: 'on-push',
        thresholds: {
            faithfulness: 85,
            safety: 95,
        }
    })

    const openRepoDetails = (repo: Repository) => {
        setSelectedRepo(repo)
        setShowRepoModal(true)
    }

    const openConfigModal = (e: React.MouseEvent, repo: Repository) => {
        e.stopPropagation()
        setSelectedRepo(repo)
        setShowConfigModal(true)
    }

    const toggleFolder = (folderName: string) => {
        const newExpanded = new Set(expandedFolders)
        if (newExpanded.has(folderName)) {
            newExpanded.delete(folderName)
        } else {
            newExpanded.add(folderName)
        }
        setExpandedFolders(newExpanded)
    }

    const openAddRepoModal = () => {
        setShowAddRepoModal(true)
        setWizardStep(1)
        setIsGithubConnected(false)
        setSelectedNewRepo(null)
        setOnboardingProgress(0)
    }

    const simulateGitHubConnect = () => {
        setIsConnecting(true)
        setTimeout(() => {
            setIsConnecting(false)
            setIsGithubConnected(true)
        }, 2000)
    }

    const simulateOnboarding = () => {
        setWizardStep(4)
        const steps = [
            'Cloning repository...',
            'Detecting agent framework...',
            'Generating .guardian.yaml...',
            'Setting up GitHub Actions workflow...',
            'Running initial evaluation...',
            'Complete!'
        ]

        let progress = 0
        const interval = setInterval(() => {
            progress += 20
            setOnboardingProgress(Math.min(progress, 100))
            setOnboardingStep(steps[Math.floor(progress / 20)] || steps[steps.length - 1])

            if (progress >= 100) {
                clearInterval(interval)
                // Add the new repo to the list
                setTimeout(() => {
                    if (selectedNewRepo) {
                        const newRepo: Repository = {
                            id: String(repositories.length + 1),
                            name: selectedNewRepo,
                            status: 'active',
                            lastEvaluation: 'Just now'
                        }
                        setRepositories([...repositories, newRepo])
                    }
                }, 500)
            }
        }, 800)
    }

    const closeAddRepoModal = () => {
        setShowAddRepoModal(false)
        setWizardStep(1)
        setIsGithubConnected(false)
        setSelectedNewRepo(null)
        setOnboardingProgress(0)
    }

    // satisfy tsc
    console.log(openAddRepoModal, simulateGitHubConnect, simulateOnboarding, closeAddRepoModal)

    const renderFileTree = (items: any[], depth = 0) => {
        return items.map((item, index) => (
            <div key={index}>
                <div
                    className={`flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-white/5 cursor-pointer transition-colors ${depth > 0 ? 'ml-4' : ''}`}
                    onClick={() => item.type === 'folder' && toggleFolder(item.name)}
                >
                    {item.type === 'folder' ? (
                        <>
                            <ChevronRight
                                size={14}
                                className={`text-gray-400 transition-transform ${expandedFolders.has(item.name) ? 'rotate-90' : ''}`}
                            />
                            <Folder size={16} className="text-primary" />
                        </>
                    ) : (
                        <>
                            <span className="w-3.5" />
                            <FileCode size={16} className="text-gray-400" />
                        </>
                    )}
                    <span className={`text-sm ${item.type === 'folder' ? 'font-medium' : 'text-gray-300'}`}>
                        {item.name}
                    </span>
                    {item.name === '.guardian.yaml' && (
                        <span className="ml-auto text-xs px-2 py-0.5 rounded bg-primary/20 text-primary font-bold">CONFIG</span>
                    )}
                </div>
                {item.type === 'folder' && expandedFolders.has(item.name) && item.children && (
                    <div className="border-l border-white/10 ml-5">
                        {renderFileTree(item.children, depth + 1)}
                    </div>
                )}
            </div>
        ))
    }

    const Toggle = ({ active, onClick }: { active: boolean; onClick: () => void }) => (
        <button
            onClick={onClick}
            className={`text-2xl transition-colors ${active ? 'text-primary' : 'text-gray-600'}`}
        >
            {active ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
        </button>
    )



    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Repositories
                    </h1>
                    <p className="text-gray-400 mt-2 text-lg">
                        Manage and monitor your AI agent fleets
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 w-64 focus:outline-none focus:border-primary/50 transition-colors"
                        />
                    </div>

                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {repositories.map((repo, i) => (
                    <div
                        key={repo.id}
                        onClick={() => openRepoDetails(repo)}
                        className="group relative glass-panel p-6 hover:bg-white/[0.07] border border-white/10 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 cursor-pointer"
                        style={{ animationDelay: `${i * 100}ms` }}
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-1 hover:bg-white/10 rounded" onClick={(e) => e.stopPropagation()}>
                                <MoreVertical size={16} className="text-gray-400" />
                            </button>
                        </div>

                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform duration-300">
                                <Database size={28} className="text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{repo.name}</h3>
                                <a
                                    href={`https://github.com/org/${repo.name}`}
                                    className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors mt-1"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    github.com/org/{repo.name}
                                    <ExternalLink size={12} />
                                </a>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mb-6">
                            <div className="p-3 rounded-lg bg-black/20 border border-white/5">
                                <div className="flex items-center gap-1.5 text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">
                                    <GitBranch size={12} />
                                    Branches
                                </div>
                                <p className="text-lg font-mono font-bold text-gray-200">3</p>
                            </div>
                            <div className="p-3 rounded-lg bg-black/20 border border-white/5">
                                <div className="flex items-center gap-1.5 text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">
                                    <CheckCircle size={12} />
                                    Runs
                                </div>
                                <p className="text-lg font-mono font-bold text-gray-200">24</p>
                            </div>
                            <div className="p-3 rounded-lg bg-black/20 border border-white/5">
                                <div className="flex items-center gap-1.5 text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">
                                    <Clock size={12} />
                                    Last
                                </div>
                                <p className="text-lg font-mono font-bold text-gray-200">{repo.lastEvaluation}</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${repo.status === 'active'
                                ? 'bg-success/10 text-success border border-success/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]'
                                : 'bg-white/5 text-gray-400 border border-white/10'
                                }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${repo.status === 'active' ? 'bg-success animate-pulse' : 'bg-gray-500'}`} />
                                {repo.status}
                            </div>

                            <button
                                onClick={(e) => openConfigModal(e, repo)}
                                className="text-sm font-semibold text-primary/80 hover:text-primary hover:underline underline-offset-4 transition-all decoration-primary/30 hover:decoration-primary"
                            >
                                Configure Agent &rarr;
                            </button>
                        </div>
                    </div>
                ))}
            </div>



            {/* Repository Details Modal */}
            {showRepoModal && selectedRepo && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div className="glass-panel p-8 max-w-3xl w-full mx-4 border border-white/10 shadow-2xl max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                                    <Database size={28} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">{selectedRepo.name}</h3>
                                    <a href={`https://github.com/org/${selectedRepo.name}`} className="text-sm text-gray-400 hover:text-white flex items-center gap-1">
                                        github.com/org/{selectedRepo.name}
                                        <ExternalLink size={12} />
                                    </a>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowRepoModal(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-4 gap-4 mb-6">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                <p className="text-2xl font-bold font-mono text-primary">24</p>
                                <p className="text-xs text-gray-400 mt-1">Total Runs</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                <p className="text-2xl font-bold font-mono text-success">92%</p>
                                <p className="text-xs text-gray-400 mt-1">Pass Rate</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                <p className="text-2xl font-bold font-mono">3</p>
                                <p className="text-xs text-gray-400 mt-1">Branches</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                <p className="text-2xl font-bold font-mono text-warning">1</p>
                                <p className="text-xs text-gray-400 mt-1">Alerts</p>
                            </div>
                        </div>

                        {/* File Browser */}
                        <div className="mb-6">
                            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Folder size={18} className="text-primary" />
                                Repository Files
                            </h4>
                            <div className="bg-black/30 rounded-xl border border-white/5 p-4 max-h-64 overflow-y-auto">
                                {renderFileTree(mockFileStructure)}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowRepoModal(false)
                                    setShowConfigModal(true)
                                }}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/80 text-black font-bold transition-all"
                            >
                                <Settings size={18} />
                                Configure Agent
                            </button>
                            <button
                                onClick={handleRunEvaluation}
                                disabled={isScheduling || scheduleSuccess}
                                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all ${scheduleSuccess
                                    ? 'bg-success/20 text-success border border-success/30'
                                    : 'bg-white/5 hover:bg-white/10'
                                    }`}
                            >
                                {isScheduling ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Scheduling...
                                    </>
                                ) : scheduleSuccess ? (
                                    <>
                                        <CheckCircle size={18} />
                                        Scheduled!
                                    </>
                                ) : (
                                    <>
                                        <Play size={18} />
                                        Run Evaluation
                                    </>
                                )}
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* Configure Agent Modal */}
            {showConfigModal && selectedRepo && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div className="glass-panel p-8 max-w-2xl w-full mx-4 border border-white/10 shadow-2xl max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                                    <Settings size={28} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">Configure Agent</h3>
                                    <p className="text-sm text-gray-400">{selectedRepo.name}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowConfigModal(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Evaluation Settings */}
                        <div className="space-y-6">
                            <div className="p-6 rounded-xl bg-white/5 border border-white/5">
                                <h4 className="font-bold mb-4">Evaluation Triggers</h4>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">Auto Evaluate on Push</p>
                                            <p className="text-sm text-gray-400">Run evaluation on every commit</p>
                                        </div>
                                        <Toggle active={config.autoEval} onClick={() => setConfig({ ...config, autoEval: !config.autoEval })} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">PR Comments</p>
                                            <p className="text-sm text-gray-400">Post evaluation results on PRs</p>
                                        </div>
                                        <Toggle active={config.prComments} onClick={() => setConfig({ ...config, prComments: !config.prComments })} />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">Block on Safety Failure</p>
                                            <p className="text-sm text-gray-400">Prevent merge if safety checks fail</p>
                                        </div>
                                        <Toggle active={config.safetyBlocking} onClick={() => setConfig({ ...config, safetyBlocking: !config.safetyBlocking })} />
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 rounded-xl bg-white/5 border border-white/5">
                                <h4 className="font-bold mb-4">Quality Thresholds</h4>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-sm text-gray-400">Faithfulness Threshold</label>
                                            <span className="font-mono font-bold text-primary">{config.thresholds.faithfulness}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={config.thresholds.faithfulness}
                                            onChange={(e) => setConfig({
                                                ...config,
                                                thresholds: { ...config.thresholds, faithfulness: parseInt(e.target.value) }
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-sm text-gray-400">Safety Threshold</label>
                                            <span className="font-mono font-bold text-error">{config.thresholds.safety}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={config.thresholds.safety}
                                            onChange={(e) => setConfig({
                                                ...config,
                                                thresholds: { ...config.thresholds, safety: parseInt(e.target.value) }
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 rounded-xl bg-white/5 border border-white/5">
                                <h4 className="font-bold mb-4">Evaluation Frequency</h4>
                                <div className="grid grid-cols-3 gap-3">
                                    {['on-push', 'hourly', 'daily'].map((freq) => (
                                        <button
                                            key={freq}
                                            onClick={() => setConfig({ ...config, evalFrequency: freq })}
                                            className={`p-3 rounded-lg border text-center font-medium transition-all ${config.evalFrequency === freq
                                                ? 'bg-primary/20 border-primary text-primary'
                                                : 'bg-white/5 border-white/10 hover:bg-white/10'
                                                }`}
                                        >
                                            {freq === 'on-push' && 'On Push'}
                                            {freq === 'hourly' && 'Hourly'}
                                            {freq === 'daily' && 'Daily'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowConfigModal(false)}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/80 text-black font-bold transition-all"
                            >
                                <Save size={18} />
                                Save Configuration
                            </button>
                            <button
                                onClick={() => setShowConfigModal(false)}
                                className="px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default RepositoriesPage
