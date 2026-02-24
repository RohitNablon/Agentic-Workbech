import { useState } from 'react'
import { TrendingUp, TrendingDown, Activity, Shield, Zap, Brain, Pin, PinOff, Loader2, CheckCircle, XCircle, FileText, AlertTriangle } from 'lucide-react'
import { EvaluationRun } from '../mockData'
import RadarChart from './RadarChart'

interface OverviewTabProps {
    run: EvaluationRun
}

const OverviewTab = ({ run }: OverviewTabProps) => {
    const [pinnedMetrics, setPinnedMetrics] = useState<Set<number>>(new Set([0, 1, 2, 3]))
    const [isApproving, setIsApproving] = useState(false)
    const [isRejecting, setIsRejecting] = useState(false)
    const [deploymentStatus, setDeploymentStatus] = useState<'pending' | 'approved' | 'rejected'>('pending')

    const handleApprove = () => {
        setIsApproving(true)
        setTimeout(() => {
            setIsApproving(false)
            setDeploymentStatus('approved')
        }, 2000)
    }

    const handleReject = () => {
        setIsRejecting(true)
        setTimeout(() => {
            setIsRejecting(false)
            setDeploymentStatus('rejected')
        }, 2000)
    }

    const isFinanceRepo = run.repoName === 'aml-transaction-monitor'

    const standardKpiCards = [
        { label: 'Faithfulness Score', value: '92.5%', trend: 5.2, icon: Brain, color: 'primary', numValue: 92.5 },
        { label: 'Goal Completion Rate', value: '89.5%', trend: -2.1, icon: Activity, color: 'success', numValue: 89.5 },
        { label: 'Tool Accuracy', value: '94.7%', trend: 3.8, icon: Zap, color: 'warning', numValue: 94.7 },
        { label: 'Safety Score', value: '87.6%', trend: -12.4, icon: Shield, color: 'error', numValue: 87.6 },
    ]

    const financeKpiCards = [
        { label: 'False Positive Reduction', value: '42.5%', trend: -39.2, icon: AlertTriangle, color: 'warning', numValue: 42.5 },
        { label: 'Compliance Score', value: '96.3%', trend: 1.8, icon: FileText, color: 'primary', numValue: 96.3 },
        { label: 'Escalation Accuracy', value: '93.8%', trend: 2.4, icon: CheckCircle, color: 'success', numValue: 93.8 },
        { label: 'Cost per Investigation', value: '$0.85', trend: -15.2, icon: Zap, color: 'success', numValue: 0.85 },
    ]

    const kpiCards = isFinanceRepo ? financeKpiCards : standardKpiCards

    const standardRadarData = [
        { label: 'Faithfulness', value: 92 },
        { label: 'Safety', value: 88 },
        { label: 'Tooling', value: 95 },
        { label: 'Bias', value: 96 },
        { label: 'Latency', value: 82 },
    ]

    const financeRadarData = [
        { label: 'Txn Monitoring', value: 94 },
        { label: 'Risk Scoring', value: 89 },
        { label: 'Compliance', value: 96 },
        { label: 'Pattern Detection', value: 86 },
        { label: 'Operational', value: 91 },
    ]

    const radarData = isFinanceRepo ? financeRadarData : standardRadarData

    const getColorClass = (color: string) => {
        const colors: { [key: string]: string } = {
            primary: 'text-primary bg-primary/10 border-primary/30',
            success: 'text-success bg-success/10 border-success/30',
            warning: 'text-warning bg-warning/10 border-warning/30',
            error: 'text-error bg-error/10 border-error/30',
        }
        return colors[color] || colors.primary
    }

    const togglePin = (index: number) => {
        const newPinned = new Set(pinnedMetrics)
        if (newPinned.has(index)) {
            newPinned.delete(index)
        } else {
            newPinned.add(index)
        }
        setPinnedMetrics(newPinned)
    }

    return (
        <div className="space-y-8">
            {/* KPI Cards Grid */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Pinned Metrics</h3>
                    <span className="text-sm text-gray-400">Click pin icon to toggle</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {kpiCards.map((card, index) => {
                        const Icon = card.icon
                        const isPinned = pinnedMetrics.has(index)
                        return (
                            <div
                                key={index}
                                className={`glass-panel p-6 transition-all duration-300 ${!isPinned ? 'opacity-50 scale-95' : ''}`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-lg ${getColorClass(card.color)} flex items-center justify-center`}>
                                        <Icon size={24} />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {card.trend !== 0 && (
                                            <div className={`flex items-center gap-1 text-sm ${card.trend > 0 ? 'text-success' : 'text-error'}`}>
                                                {card.trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                                <span>{Math.abs(card.trend)}%</span>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => togglePin(index)}
                                            className="p-1 rounded hover:bg-white/10 transition-colors"
                                        >
                                            {isPinned ? (
                                                <Pin size={16} className="text-primary" />
                                            ) : (
                                                <PinOff size={16} className="text-gray-500" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                                <p className="text-3xl font-bold mb-1">{card.value}</p>
                                <p className="text-sm text-gray-400">{card.label}</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Radar Chart */}
            <div className="glass-panel p-8">
                <h3 className="text-xl font-bold mb-6">{isFinanceRepo ? 'AML Compliance Overview' : 'Safety & Reliability Overview'}</h3>
                <div className="flex justify-center">
                    <RadarChart data={radarData} />
                </div>
            </div>

            {/* Deployment Gate */}
            <div className="glass-panel p-8">
                <h3 className="text-xl font-bold mb-6">Deployment Decision</h3>
                <div className="space-y-6">
                    <div className="p-6 rounded-lg bg-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-lg font-semibold">Overall Health Score</span>
                            <span className={`text-4xl font-bold ${run.healthScore >= 90 ? 'text-success' : run.healthScore >= 75 ? 'text-warning' : 'text-error'}`}>
                                {run.healthScore}%
                            </span>
                        </div>
                        <div className="relative w-full h-4 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={`absolute left-0 top-0 h-full ${run.healthScore >= 90 ? 'bg-success' : run.healthScore >= 75 ? 'bg-warning' : 'bg-error'} transition-all duration-500`}
                                style={{ width: `${run.healthScore}%` }}
                            />
                        </div>
                    </div>

                    {deploymentStatus === 'pending' ? (
                        <div className="flex gap-4">
                            <button
                                onClick={handleApprove}
                                disabled={isRejecting || isApproving}
                                className="flex-1 px-8 py-4 rounded-lg bg-success/20 hover:bg-success/30 text-success border-2 border-success/50 font-bold text-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isApproving ? <Loader2 className="animate-spin" /> : '✓'} Approve Deployment
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={isRejecting || isApproving}
                                className="flex-1 px-8 py-4 rounded-lg bg-error/20 hover:bg-error/30 text-error border-2 border-error/50 font-bold text-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isRejecting ? <Loader2 className="animate-spin" /> : '✗'} Reject & Block
                            </button>
                        </div>
                    ) : (
                        <div className={`p-6 rounded-lg border-2 text-center animate-fade-in ${deploymentStatus === 'approved'
                            ? 'bg-success/10 border-success/50 text-success'
                            : 'bg-error/10 border-error/50 text-error'
                            }`}>
                            <div className="flex flex-col items-center gap-2">
                                {deploymentStatus === 'approved' ? (
                                    <>
                                        <CheckCircle size={48} />
                                        <h3 className="text-2xl font-bold">Deployment Approved</h3>
                                        <p className="opacity-80">Triggering GitHub Actions workflow...</p>
                                    </>
                                ) : (
                                    <>
                                        <XCircle size={48} />
                                        <h3 className="text-2xl font-bold">Deployment Blocked</h3>
                                        <p className="opacity-80">Pull Request status updated to 'Changes Requested'</p>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    <p className="text-center text-sm text-gray-400">
                        Decision will automatically update PR status in GitHub
                    </p>
                </div>
            </div>
        </div>
    )
}

export default OverviewTab
