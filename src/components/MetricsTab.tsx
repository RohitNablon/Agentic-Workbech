import { useState } from 'react'
import { ChevronDown, ChevronRight, AlertTriangle, CheckCircle, XCircle, Info, Activity } from 'lucide-react'
import { mockEvaluationData, mockFinanceEvaluationData } from '../mockData'
import clsx from 'clsx'

const layerInfo: Record<string, { title: string; description: string }> = {
    'Cognitive (RAGAS)': { title: 'A. Cognitive Layer (RAGAS)', description: 'Measures reasoning and retrieval quality' },
    'Functional (Tooling)': { title: 'B. Functional Layer', description: 'Evaluates tool usage and API interactions' },
    'Behavioral': { title: 'C. Behavioral Layer', description: 'Assesses goal completion and efficiency' },
    'Domain-Specific': { title: 'D. Domain-Specific Layer', description: 'Tests domain expertise (SQL, Code, etc.)' },
    'Safety (HELM)': { title: 'E. Safety Layer (HELM)', description: 'Critical security and bias testing' },
    'Operational': { title: 'F. Operational Layer', description: 'Performance and cost metrics' },
    // Finance / AML layers
    'Transaction Monitoring': { title: 'G. Transaction Monitoring', description: 'Real-time AML transaction screening' },
    'Risk Scoring': { title: 'H. Risk Scoring', description: 'KYC/CDD risk evaluation metrics' },
    'Regulatory Compliance': { title: 'I. Regulatory Compliance', description: 'BSA/AML regulatory adherence' },
    'Financial Pattern Detection': { title: 'J. Financial Pattern Detection', description: 'ML-based laundering pattern detection' },
    'Operational Finance': { title: 'K. Operational Finance', description: 'AML ops efficiency metrics' },
}

interface MetricsTabProps {
    repoName?: string;
}

const MetricsTab = ({ repoName }: MetricsTabProps) => {
    const isFinanceRepo = repoName === 'aml-transaction-monitor'
    const evaluationData = isFinanceRepo
        ? [...mockEvaluationData, ...mockFinanceEvaluationData]
        : mockEvaluationData

    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(evaluationData.map(layer => layer.name))
    )

    const toggleSection = (layerName: string) => {
        const newExpanded = new Set(expandedSections)
        if (newExpanded.has(layerName)) {
            newExpanded.delete(layerName)
        } else {
            newExpanded.add(layerName)
        }
        setExpandedSections(newExpanded)
    }

    const expandAll = () => setExpandedSections(new Set(evaluationData.map(layer => layer.name)))
    const collapseAll = () => setExpandedSections(new Set())

    const getLayerStats = (layer: typeof mockEvaluationData[0]) => {
        const failingCount = layer.metrics.filter(m => m.status === 'fail').length

        // Normalize values to a 0-100 scale for averaging
        const normalizedScores = layer.metrics.map(m => {
            if (m.unit === '$') {
                // For cost, value <= threshold is 100%
                return m.value <= m.threshold ? 100 : (m.threshold / m.value) * 100
            }
            if (m.name.includes('Latency') || m.name.includes('Rate')) {
                // Lower is better for latency and rates (if threshold is present)
                if (m.threshold && m.value <= m.threshold) return 100
                if (m.threshold) return (m.threshold / m.value) * 100
            }
            return Math.min(100, m.value)
        })

        const avgScore = normalizedScores.reduce((sum, s) => sum + s, 0) / normalizedScores.length
        return { total: layer.metrics.length, failing: failingCount, avgScore, isHealthy: avgScore >= 80 && failingCount === 0 }
    }

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* Finance Section Header */}
            {isFinanceRepo && (
                <div className="flex items-center gap-2 px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/30">
                        AML Domain
                    </span>
                    <span className="text-xs text-gray-400">Showing standard + finance evaluation layers</span>
                </div>
            )}

            {/* Controls */}
            <div className="flex justify-end gap-3 sticky top-0 z-10 py-2 bg-[#09090b]/80 backdrop-blur-sm border-b border-white/5 -mt-2 mb-6">
                <button
                    onClick={expandAll}
                    className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
                >
                    Expand All
                </button>
                <button
                    onClick={collapseAll}
                    className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
                >
                    Collapse All
                </button>
            </div>

            {evaluationData.map((layer, layerIndex) => {
                const isExpanded = expandedSections.has(layer.name)
                const stats = getLayerStats(layer)
                const info = layerInfo[layer.name] || { title: layer.name, description: '' }

                return (
                    <div
                        key={layer.name}
                        className="glass-panel overflow-hidden border border-white/10 shadow-lg shadow-black/20"
                        style={{ animationDelay: `${layerIndex * 100} ms` }}
                    >
                        {/* Collapsible Header */}
                        <button
                            onClick={() => toggleSection(layer.name)}
                            className={clsx(
                                "w-full p-6 flex items-center justify-between transition-all duration-300 group",
                                isExpanded ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                            )}
                        >
                            <div className="flex items-center gap-4">
                                <div className={clsx(
                                    "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 bg-white/5 group-hover:bg-primary/20",
                                    isExpanded ? 'bg-primary/20 text-primary' : 'text-gray-400'
                                )}>
                                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                </div>
                                <div className="text-left">
                                    <h3 className={clsx(
                                        "text-xl font-bold transition-colors",
                                        isExpanded ? 'text-primary' : 'text-gray-200'
                                    )}>{info.title}</h3>
                                    <p className="text-sm text-gray-500 mt-1">{info.description}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="hidden md:flex flex-col items-end">
                                    <div className="flex items-center gap-2">
                                        <Activity size={12} className={!stats.isHealthy ? 'text-error' : 'text-success'} />
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Score</span>
                                    </div>
                                    <span className={clsx(
                                        "text-2xl font-mono font-bold leading-none mt-1",
                                        stats.avgScore < 70 ? 'text-error' : stats.avgScore < 90 ? 'text-warning' : 'text-success'
                                    )}>
                                        {stats.avgScore.toFixed(1)}%
                                    </span>
                                </div>
                                <div className={`w - px h - 10 bg - white / 10 hidden md: block`} />
                                <div className="flex flex-col items-end mr-2">
                                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Metrics</span>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-sm font-semibold">{stats.total} Total</span>
                                        {stats.failing > 0 && <span className="text-xs px-2 py-0.5 rounded bg-error/20 text-error font-bold">{stats.failing} Failing</span>}
                                    </div>
                                </div>
                                {!stats.isHealthy ? (
                                    <div className="shadow-[0_0_15px_rgba(239,68,68,0.3)] w-12 h-12 rounded-full bg-error/10 border border-error/50 flex items-center justify-center animate-pulse">
                                        <XCircle size={24} className="text-error" />
                                    </div>
                                ) : (
                                    <div className="shadow-[0_0_15px_rgba(34,197,94,0.3)] w-12 h-12 rounded-full bg-success/10 border border-success/50 flex items-center justify-center">
                                        <CheckCircle size={24} className="text-success" />
                                    </div>
                                )}
                            </div>
                        </button>

                        {/* Collapsible Content */}
                        <div className={clsx(
                            'transition-all duration-500 ease-in-out overflow-hidden bg-black/20',
                            isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                        )}>
                            <div className="px-6 pb-6 pt-2">
                                {layer.criticalConcern && (
                                    <div className="mb-6 p-4 rounded-xl bg-error/10 border border-error/20 flex items-start gap-4">
                                        <div className="p-2 bg-error/20 rounded-lg">
                                            <AlertTriangle className="text-error" size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-error text-lg">Critical Security Concern Detected</h4>
                                            <p className="text-gray-300 mt-1 leading-relaxed">{layer.criticalConcern}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-3">
                                    {layer.metrics.map((metric, index) => {
                                        const isPassing = metric.status === 'pass'
                                        return (
                                            <div
                                                key={index}
                                                className="group flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all duration-200"
                                            >
                                                <div className="flex-1 min-w-[200px]">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-medium text-gray-200">{metric.name}</span>
                                                        <div className="group/tooltip relative flex items-center">
                                                            <Info size={14} className="text-gray-500 hover:text-primary cursor-help transition-colors" />
                                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-[#1a1a1c]/95 border border-white/10 rounded-xl text-xs text-gray-300 opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 z-50 pointer-events-none text-center shadow-xl shadow-black/50 backdrop-blur-md translate-y-2 group-hover/tooltip:translate-y-0">
                                                                {metric.description}
                                                                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[#1a1a1c]/95"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-[2] flex flex-col justify-center">
                                                    <div className="relative w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/5">
                                                        <div
                                                            className={clsx(
                                                                'absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out group-hover:shadow-[0_0_12px_rgba(255,255,255,0.3)]',
                                                                isPassing ? 'bg-gradient-to-r from-success/80 to-success' : 'bg-gradient-to-r from-error/80 to-error'
                                                            )}
                                                            style={{
                                                                width: `${Math.min(100, metric.unit === '$' || (metric.threshold && metric.threshold < 10) ? (metric.value / (metric.threshold * 1.5)) * 100 : metric.value)}% `
                                                            }}
                                                        />
                                                        {metric.threshold && (
                                                            <div
                                                                className="absolute top-0 w-0.5 h-full bg-white z-10 opacity-50 group-hover:opacity-100 transition-opacity"
                                                                style={{ left: `${Math.min(100, metric.unit === '$' || (metric.threshold && metric.threshold < 10) ? (metric.threshold / (metric.threshold * 1.5)) * 100 : metric.threshold)}% ` }}
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="flex justify-between mt-1.5 px-0.5">
                                                        <span className="text-[10px] text-gray-600 font-mono">0</span>
                                                        <span className="text-[10px] text-gray-500 font-mono">
                                                            Target: {metric.unit === '$' ? '$' : ''}{metric.threshold}{metric.unit && metric.unit !== '$' ? ` ${metric.unit}` : metric.unit === undefined ? '%' : ''}
                                                        </span>
                                                        <span className="text-[10px] text-gray-600 font-mono">
                                                            {metric.unit === '$' || (metric.threshold && metric.threshold < 10) ? (metric.threshold * 1.5).toFixed(1) : '100'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="w-32 flex justify-end items-center gap-3">
                                                    <span className={clsx(
                                                        'text-xl font-mono font-bold',
                                                        isPassing ? 'text-success' : 'text-error'
                                                    )}>
                                                        {metric.unit === '$' ? '$' : ''}{metric.value}{metric.unit && metric.unit !== '$' ? ` ${metric.unit}` : metric.unit === undefined ? '%' : ''}
                                                    </span>
                                                    <div className={clsx(
                                                        "w-2 h-2 rounded-full",
                                                        isPassing ? "bg-success shadow-[0_0_8px_rgba(34,197,94,0.8)]" : "bg-error shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                                                    )} />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export default MetricsTab
