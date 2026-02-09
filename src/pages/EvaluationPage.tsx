import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { mockEvaluationRuns } from '../mockData'
import MetricsTab from '../components/MetricsTab'
import OverviewTab from '../components/OverviewTab'
import CustomTab from '../components/CustomTab'

const EvaluationPage = () => {
    const { runId } = useParams()
    const [activeTab, setActiveTab] = useState<'metrics' | 'overview' | 'custom'>('metrics')

    const runs = JSON.parse(localStorage.getItem('guardian_runs') || '[]')
    const allRuns = runs.length > 0 ? runs : mockEvaluationRuns
    const run = allRuns.find((r: any) => r.id === runId)

    if (!run) {
        return <div>Run not found</div>
    }

    const tabs = [
        { id: 'metrics' as const, label: 'Metrics', subtitle: '6-Level Deep Dive' },
        { id: 'overview' as const, label: 'Overview', subtitle: 'Executive Dashboard' },
        { id: 'custom' as const, label: 'Custom', subtitle: 'Sandbox Testing' },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/" className="w-10 h-10 rounded-lg glass-panel-hover flex items-center justify-center">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold">Evaluation Report</h1>
                        <p className="text-gray-400 mt-1">Commit {run.commitId} • {run.branch}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="glass-panel px-6 py-3">
                        <p className="text-sm text-gray-400">Health Score</p>
                        <p className={`text-2xl font-bold ${run.healthScore >= 90 ? 'text-success' : run.healthScore >= 75 ? 'text-warning' : 'text-error'}`}>
                            {run.healthScore}%
                        </p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="glass-panel">
                <div className="flex border-b border-white/10">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 px-6 py-4 text-left transition-all border-b-2 ${activeTab === tab.id
                                ? 'border-primary bg-primary/5 text-primary'
                                : 'border-transparent hover:bg-white/5 text-gray-400'
                                }`}
                        >
                            <div className="font-semibold text-lg">{tab.label}</div>
                            <div className="text-sm opacity-75">{tab.subtitle}</div>
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="p-6">
                    {activeTab === 'metrics' && <MetricsTab />}
                    {activeTab === 'overview' && <OverviewTab run={run} />}
                    {activeTab === 'custom' && <CustomTab />}
                </div>
            </div>
        </div>
    )
}

export default EvaluationPage
