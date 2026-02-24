import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Activity, CheckCircle, XCircle, AlertCircle, GitCommit, Calendar, Plus, Github, ArrowRight, ArrowLeft, Loader2, Database, Search, X, ToggleLeft, ToggleRight, Clock, Zap, Shield } from 'lucide-react'
import { mockRepositories, mockEvaluationRuns, EvaluationRun, Repository } from '../mockData'

// Mock available repos from GitHub
const mockAvailableRepos = [
    { name: 'text2sql-analyst', private: false, stars: 45, language: 'Python' },
    { name: 'aml-transaction-monitor', private: true, stars: 124, language: 'Python' },
    { name: 'inventory-optimization-bot', private: true, stars: 12, language: 'TypeScript' },
    { name: 'logistics-route-planner', private: false, stars: 89, language: 'Python' },
    { name: 'market-trend-predictor', private: true, stars: 23, language: 'Python' },
    { name: 'compliance-audit-assistant', private: false, stars: 156, language: 'Python' },
]

// Evaluation pipeline stages removed.

const HomePage = () => {
    const [repositories, setRepositories] = useState<Repository[]>(() => {
        const saved = localStorage.getItem('guardian_repositories');
        let initialValues = saved ? JSON.parse(saved) : mockRepositories;

        // Migration: Ensure aml-transaction-monitor is present
        if (!initialValues.some((r: any) => r.name === 'aml-transaction-monitor')) {
            const amlRepo = mockRepositories.find(r => r.name === 'aml-transaction-monitor');
            if (amlRepo) initialValues = [...initialValues, amlRepo];
        }
        return initialValues;
    });

    const [evaluationRuns, setEvaluationRuns] = useState<EvaluationRun[]>(() => {
        const saved = localStorage.getItem('guardian_runs');
        let initialValues = saved ? JSON.parse(saved) : mockEvaluationRuns;

        // Migration: Ensure aml run is present
        if (!initialValues.some((r: any) => r.repoName === 'aml-transaction-monitor')) {
            const amlRuns = mockEvaluationRuns.filter(r => r.repoName === 'aml-transaction-monitor');
            initialValues = [...amlRuns, ...initialValues];
        }

        // Data Cleansing: Ensure mock runs are mapped correctly (fixes potential localStorage corruption)
        const fixedValues = initialValues.map((run: any) => {
            if (run.id === '1' || run.commitId === 'a3f9d2e') return { ...run, repoName: 'supply-chain-optimizer' };
            if (run.id === '6' || run.commitId === 'f8c3d1a') return { ...run, repoName: 'aml-transaction-monitor' };
            return run;
        });

        return fixedValues;
    });
    const [showAddRepoModal, setShowAddRepoModal] = useState(false)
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

    const [showScheduledMessage, setShowScheduledMessage] = useState(false)

    // Persistence
    useEffect(() => {
        localStorage.setItem('guardian_repositories', JSON.stringify(repositories));
    }, [repositories]);

    useEffect(() => {
        localStorage.setItem('guardian_runs', JSON.stringify(evaluationRuns));
    }, [evaluationRuns]);

    // Background Job Poller
    useEffect(() => {
        const interval = setInterval(() => {
            setEvaluationRuns(prevRuns => {
                const now = Date.now();
                let hasChanges = false;
                const newRuns = prevRuns.map(run => {
                    // Transition from scheduled to running after 3s
                    if (run.status === 'scheduled' && run.startTime && now - run.startTime > 3000) {
                        hasChanges = true;
                        return { ...run, status: 'running' as const };
                    }
                    // Transition from running to completed after 1.5 mins (90000ms)
                    if (run.status === 'running' && run.startTime && now - run.startTime > 90000) {
                        hasChanges = true;
                        const score = Math.floor(Math.random() * 20) + 80; // 80-100
                        const status = score >= 90 ? 'pass' : score >= 75 ? 'warning' : 'fail';
                        return {
                            ...run,
                            status: status as 'pass' | 'fail' | 'warning',
                            healthScore: score,
                            endTime: now
                        };
                    }
                    return run;
                });
                return hasChanges ? newRuns : prevRuns;
            });
        }, 3000); // Check every 3s
        return () => clearInterval(interval);
    }, []);


    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pass':
                return <CheckCircle className="text-success" size={20} />
            case 'fail':
                return <XCircle className="text-error" size={20} />
            case 'warning':
                return <AlertCircle className="text-warning" size={20} />
            case 'scheduled':
                return <Clock className="text-gray-400" size={20} />
            case 'running':
                return <Loader2 className="text-primary animate-spin" size={20} />
            default:
                return null
        }
    }

    const getHealthScoreColor = (score: number) => {
        if (score >= 90) return 'text-success'
        if (score >= 75) return 'text-warning'
        return 'text-error'
    }

    const openAddRepoModal = () => {
        setShowAddRepoModal(true)
        setWizardStep(1)
        setIsGithubConnected(false)
        setSelectedNewRepo(null)
        setOnboardingProgress(0)
    }

    const closeAddRepoModal = () => {
        setShowAddRepoModal(false)
        setWizardStep(1)
        setIsGithubConnected(false)
        setSelectedNewRepo(null)
        setOnboardingProgress(0)
        setShowScheduledMessage(false)
    }

    const simulateGitHubConnect = () => {
        setIsConnecting(true)
        setTimeout(() => {
            setIsConnecting(false)
            setIsGithubConnected(true)
        }, 2000)
    }


    const simulateOnboarding = () => {
        // Check for existing active run
        const hasActiveRun = evaluationRuns.some(run =>
            run.repoName === selectedNewRepo &&
            ['scheduled', 'running'].includes(run.status)
        )

        if (hasActiveRun) {
            alert(`An evaluation is already in progress for ${selectedNewRepo}`)
            return
        }

        setWizardStep(4)
        const steps = [
            'Cloning repository...',
            'Detecting agent framework...',
            'Generating .guardian.yaml...',
            'Setting up GitHub Actions workflow...',
            'Scheduling initial evaluation...',
        ]

        let progress = 0
        const interval = setInterval(() => {
            progress += 25
            setOnboardingProgress(Math.min(progress, 100))
            setOnboardingStep(steps[Math.floor(progress / 25)] || steps[steps.length - 1])

            if (progress >= 100) {
                clearInterval(interval)
                setTimeout(() => {
                    scheduleNewEvaluation()
                }, 500)
            }
        }, 800)
    }

    const scheduleNewEvaluation = () => {
        if (selectedNewRepo) {
            // Add repo if it doesn't exist (it shouldn't in this flow)
            const newRepo = {
                id: String(repositories.length + 1),
                name: selectedNewRepo,
                status: 'active' as const,
                lastEvaluation: 'Scheduled'
            }
            // Only add if not exists
            setRepositories(prev => {
                const exists = prev.some(r => r.name === newRepo.name)
                return exists ? prev : [...prev, newRepo]
            })

            const now = new Date()
            const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
            const commitId = Math.random().toString(36).substring(2, 9)

            const newRun: EvaluationRun = {
                id: String(evaluationRuns.length + 1),
                commitId: commitId,
                date: dateStr,
                status: 'scheduled',
                healthScore: 0,
                branch: 'main',
                repoName: selectedNewRepo,
                startTime: Date.now()
            }

            setEvaluationRuns(prev => [newRun, ...prev])
            setShowScheduledMessage(true)
        }
    }

    const Toggle = ({ active, onClick }: { active: boolean; onClick: () => void }) => (
        <button
            onClick={onClick}
            className={`text-2xl transition-colors ${active ? 'text-primary' : 'text-gray-600'}`}
        >
            {active ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
        </button>
    )

    // renderPipelineView removed.

    const renderWizardStep = () => {
        if (showScheduledMessage) {
            return (
                <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/10 flex items-center justify-center">
                        <Clock size={40} className="text-success" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">Evaluation Scheduled</h3>
                    <p className="text-gray-400 mb-8 max-w-md mx-auto">
                        Your agent evaluation has been queued and will start shortly.
                        The process typically takes 2-3 minutes.
                    </p>

                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 max-w-sm mx-auto mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-400">Status</span>
                            <span className="text-primary font-medium flex items-center gap-2">
                                <Loader2 size={14} className="animate-spin" />
                                Scheduled
                            </span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-1/3 animate-pulse" />
                        </div>
                    </div>

                    <button
                        onClick={closeAddRepoModal}
                        className="px-8 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/80 transition-all"
                    >
                        Return to Dashboard
                    </button>
                </div>
            )
        }

        switch (wizardStep) {
            case 1:
                return (
                    <div className="text-center py-8">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 flex items-center justify-center">
                            <Github size={40} />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Connect to GitHub</h3>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">
                            Authorize Agent Evaluator to access your repositories and set up continuous evaluation pipelines.
                        </p>

                        {!isGithubConnected ? (
                            <button
                                onClick={simulateGitHubConnect}
                                disabled={isConnecting}
                                className="flex items-center gap-3 mx-auto px-8 py-4 rounded-xl bg-white text-black font-bold hover:bg-gray-100 transition-all disabled:opacity-50"
                            >
                                {isConnecting ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    <>
                                        <Github size={20} />
                                        Connect with GitHub
                                    </>
                                )}
                            </button>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center justify-center gap-2 text-success">
                                    <CheckCircle size={24} />
                                    <span className="font-bold">GitHub Connected Successfully!</span>
                                </div>
                                <button
                                    onClick={() => setWizardStep(2)}
                                    className="flex items-center gap-2 mx-auto px-8 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/80 transition-all"
                                >
                                    Continue
                                    <ArrowRight size={18} />
                                </button>
                            </div>
                        )}

                        <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10 max-w-md mx-auto">
                            <p className="text-xs text-gray-400">
                                🔒 We only request read access to your repositories and the ability to create GitHub Actions workflows.
                            </p>
                        </div>
                    </div>
                )

            case 2:
                return (
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <button onClick={() => setWizardStep(1)} className="p-2 hover:bg-white/10 rounded-lg">
                                <ArrowLeft size={18} />
                            </button>
                            <h3 className="text-xl font-bold">Select Repository</h3>
                        </div>

                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search repositories..."
                                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-primary/50"
                            />
                        </div>

                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {mockAvailableRepos.filter(repo => !repositories.some(r => r.name === repo.name)).map((repo) => (
                                <div
                                    key={repo.name}
                                    onClick={() => setSelectedNewRepo(repo.name)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedNewRepo === repo.name
                                        ? 'bg-primary/10 border-primary'
                                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Database size={20} className={selectedNewRepo === repo.name ? 'text-primary' : 'text-gray-400'} />
                                            <div>
                                                <p className="font-semibold">{repo.name}</p>
                                                <p className="text-xs text-gray-400">{repo.language} • ⭐ {repo.stars}</p>
                                            </div>
                                        </div>
                                        {repo.private && (
                                            <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-400">Private</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={() => setWizardStep(3)}
                                disabled={!selectedNewRepo}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Configure
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )

            case 3:
                return (
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <button onClick={() => setWizardStep(2)} className="p-2 hover:bg-white/10 rounded-lg">
                                <ArrowLeft size={18} />
                            </button>
                            <h3 className="text-xl font-bold">Configure Evaluation</h3>
                        </div>

                        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6 flex items-center gap-4">
                            <Database size={24} className="text-primary" />
                            <div>
                                <p className="font-bold">{selectedNewRepo}</p>
                                <p className="text-sm text-gray-400">Ready to configure</p>
                            </div>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <Zap size={20} className="text-primary" />
                                    <div>
                                        <p className="font-medium">Auto-Evaluate on Push</p>
                                        <p className="text-sm text-gray-400">Run evaluation on every commit</p>
                                    </div>
                                </div>
                                <Toggle
                                    active={newRepoConfig.autoEval}
                                    onClick={() => setNewRepoConfig({ ...newRepoConfig, autoEval: !newRepoConfig.autoEval })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <Github size={20} className="text-gray-400" />
                                    <div>
                                        <p className="font-medium">PR Comments</p>
                                        <p className="text-sm text-gray-400">Post results on Pull Requests</p>
                                    </div>
                                </div>
                                <Toggle
                                    active={newRepoConfig.prComments}
                                    onClick={() => setNewRepoConfig({ ...newRepoConfig, prComments: !newRepoConfig.prComments })}
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <Shield size={20} className="text-error" />
                                    <div>
                                        <p className="font-medium">Block on Safety Failures</p>
                                        <p className="text-sm text-gray-400">Prevent merge if safety checks fail</p>
                                    </div>
                                </div>
                                <Toggle
                                    active={newRepoConfig.safetyBlocking}
                                    onClick={() => setNewRepoConfig({ ...newRepoConfig, safetyBlocking: !newRepoConfig.safetyBlocking })}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={simulateOnboarding}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/80 transition-all"
                            >
                                Start Onboarding
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                )

            case 4:
                return (
                    <div className="text-center py-8">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center relative">
                            <Loader2 size={40} className="text-primary animate-spin" />
                        </div>

                        <h3 className="text-2xl font-bold mb-2">Setting Up Repository</h3>
                        <p className="text-gray-400 mb-6">{selectedNewRepo}</p>

                        <div className="max-w-md mx-auto mb-6">
                            <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-500"
                                    style={{ width: `${onboardingProgress}%` }}
                                />
                            </div>
                            <p className="text-sm text-gray-400 mt-3">{onboardingStep}</p>
                        </div>

                        <div className="max-w-md mx-auto space-y-3 text-left mb-8">
                            {[
                                { label: 'Clone repository', done: onboardingProgress >= 25 },
                                { label: 'Detect agent framework', done: onboardingProgress >= 50 },
                                { label: 'Generate .guardian.yaml', done: onboardingProgress >= 75 },
                                { label: 'Setup GitHub Actions', done: onboardingProgress >= 100 },
                            ].map((step, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${step.done ? 'bg-success' : 'bg-white/10'
                                        }`}>
                                        {step.done && <CheckCircle size={12} className="text-black" />}
                                    </div>
                                    <span className={step.done ? 'text-white' : 'text-gray-500'}>{step.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )

            default:
                return null
        }
    }

    return (
        <div className="space-y-8">
            {/* Repository Grid */}
            <section>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Activity className="text-primary" size={28} />
                    Connected Agentic Solutions
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Add New Repo Card - Prominent CTA */}
                    <div
                        onClick={openAddRepoModal}
                        className="glass-panel p-6 cursor-pointer border-2 border-dashed border-primary/30 hover:border-primary/60 hover:bg-primary/5 transition-all flex flex-col items-center justify-center min-h-[160px] group"
                    >
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Plus size={28} className="text-primary" />
                        </div>
                        <p className="font-semibold text-primary">Connect New Agent</p>
                        <p className="text-sm text-gray-400 mt-1">Add a repository</p>
                    </div>

                    {repositories.map((repo) => {
                        // Find the newest run for this repo by checking date strings
                        const latestRun = [...evaluationRuns]
                            .filter(run => run.repoName === repo.name)
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                        const cardContent = (
                            <div className="glass-panel-hover p-6 h-full transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-lg">{repo.name}</h3>
                                    <div className={`w-3 h-3 rounded-full ${repo.status === 'active' ? 'bg-success animate-pulse' : 'bg-gray-500'}`}></div>
                                </div>
                                <p className="text-sm text-gray-400">Last evaluated: {repo.lastEvaluation}</p>
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <span className={`text-xs px-3 py-1 rounded-full ${repo.status === 'active' ? 'bg-success/10 text-success' : 'bg-gray-500/10 text-gray-400'}`}>
                                        {repo.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        );

                        return latestRun && !['scheduled', 'running'].includes(latestRun.status) ? (
                            <Link
                                key={repo.id}
                                to={`/evaluation/${latestRun.id}`}
                                className="cursor-pointer block"
                            >
                                {cardContent}
                            </Link>
                        ) : (
                            <div key={repo.id} className="cursor-default">
                                {cardContent}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Run History Table */}
            <section>
                <h2 className="text-2xl font-bold mb-6">Evaluation History</h2>
                <div className="glass-panel">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Project</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Commit ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Branch</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Date</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Health Score</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {evaluationRuns.map((run, index) => (
                                    <tr
                                        key={run.id}
                                        className={`border-b border-white/5 hover:bg-white/5 transition-colors ${index === evaluationRuns.length - 1 ? 'border-b-0' : ''}`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {getStatusIcon(run.status)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-white">{run.repoName}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <GitCommit size={16} className="text-gray-400" />
                                                <code className="text-sm text-primary">{run.commitId}</code>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-300">{run.branch}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                                <Calendar size={16} />
                                                {run.date}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-lg font-bold ${getHealthScoreColor(run.healthScore)}`}>
                                                {run.healthScore}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {['scheduled', 'running'].includes(run.status) ? (
                                                <button
                                                    disabled
                                                    className="px-4 py-2 rounded-lg bg-white/5 text-gray-500 border border-white/5 text-sm font-medium cursor-not-allowed"
                                                >
                                                    Processing...
                                                </button>
                                            ) : (
                                                <Link
                                                    to={`/evaluation/${run.id}`}
                                                    className="px-4 py-2 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-sm font-medium transition-all inline-block"
                                                >
                                                    View Details
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Add Repository Modal - WIDER */}
            {showAddRepoModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
                    <div className={`glass-panel p-8 max-w-xl w-full border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto`}>
                        {/* Step Indicator */}
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4].map((step) => (
                                    <div key={step} className="flex items-center">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${wizardStep >= step
                                            ? 'bg-primary text-black'
                                            : 'bg-white/10 text-gray-400'
                                            }`}>
                                            {wizardStep > step ? <CheckCircle size={16} /> : step}
                                        </div>
                                        {step < 4 && (
                                            <div className={`w-8 h-0.5 ${wizardStep > step ? 'bg-primary' : 'bg-white/10'}`} />
                                        )}
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={closeAddRepoModal}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {renderWizardStep()}
                    </div>
                </div>
            )}
        </div >
    )
}

export default HomePage
