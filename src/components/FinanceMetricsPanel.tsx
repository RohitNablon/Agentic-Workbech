import { useState } from 'react'
import { ChevronDown, ChevronRight, AlertTriangle, CheckCircle, Info, DollarSign, Shield, TrendingUp, Clock, Activity, FileText, MessageSquare, Terminal, Cpu } from 'lucide-react'
import { mockFinanceEvaluationData, mockFinanceTraces } from '../mockData'
import clsx from 'clsx'

const layerNames: { [key: string]: { title: string; description: string; icon: any } } = {
    'Transaction Monitoring': { title: 'A. Transaction Monitoring', description: 'Real-time AML transaction screening', icon: Activity },
    'Risk Scoring': { title: 'B. Risk Scoring', description: 'KYC/CDD risk evaluation metrics', icon: Shield },
    'Regulatory Compliance': { title: 'C. Regulatory Compliance', description: 'BSA/AML regulatory adherence', icon: FileText },
    'Financial Pattern Detection': { title: 'D. Financial Pattern Detection', description: 'ML-based laundering pattern detection', icon: TrendingUp },
    'Operational Finance': { title: 'E. Operational Finance', description: 'AML ops efficiency metrics', icon: Clock },
}

const FinanceMetricsPanel = () => {
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Transaction Monitoring']))

    const toggleSection = (layerName: string) => {
        const newExpanded = new Set(expandedSections)
        if (newExpanded.has(layerName)) {
            newExpanded.delete(layerName)
        } else {
            newExpanded.add(layerName)
        }
        setExpandedSections(newExpanded)
    }

    const expandAll = () => setExpandedSections(new Set(mockFinanceEvaluationData.map(l => l.name)))
    const collapseAll = () => setExpandedSections(new Set())

    const getLayerStats = (layer: typeof mockFinanceEvaluationData[0]) => {
        const total = layer.metrics.length
        const passing = layer.metrics.filter(m => m.status === 'pass').length
        const failing = layer.metrics.filter(m => m.status === 'fail').length
        return { total, passing, failing }
    }

    // Compute overall AML compliance score
    const overallScore = (() => {
        const allMetrics = mockFinanceEvaluationData.flatMap(l => l.metrics)
        const percentMetrics = allMetrics.filter(m => m.unit === '%')
        if (percentMetrics.length === 0) return 0
        return +(percentMetrics.reduce((sum, m) => sum + m.value, 0) / percentMetrics.length).toFixed(1)
    })()

    // KPI summary cards
    const kpiCards = [
        { label: 'False Positive Reduction', value: '42.5%', icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
        { label: 'Compliance Score', value: '96.3%', icon: FileText, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/30' },
    ]

    // Risk gauge angle calculation (0-180 degrees)
    const gaugeAngle = (overallScore / 100) * 180

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Finance KPI Summary Cards */}
            <div>
                <div className="flex items-center gap-3 mb-6 text-emerald-400">
                    <DollarSign size={20} />
                    <h3 className="text-lg font-semibold text-white">AML Compliance Overview</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {kpiCards.map((card, index) => {
                        const Icon = card.icon
                        return (
                            <div key={index} className="glass-panel p-5 hover:bg-white/5 transition-all duration-300">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`w-10 h-10 rounded-lg ${card.bg} ${card.border} border flex items-center justify-center`}>
                                        <Icon size={20} className={card.color} />
                                    </div>
                                </div>
                                <p className="text-2xl font-bold mb-1">{card.value}</p>
                                <p className="text-sm text-gray-400">{card.label}</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Risk Gauge + Transaction Volume */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* AML Compliance Gauge */}
                <div className="glass-panel p-6">
                    <h4 className="text-base font-semibold mb-4 flex items-center gap-2">
                        <Activity size={16} className="text-primary" />
                        Overall AML Compliance Score
                    </h4>
                    <div className="flex flex-col items-center">
                        <svg viewBox="0 0 200 120" className="w-64 h-40">
                            {/* Background arc */}
                            <path
                                d="M 20 110 A 80 80 0 0 1 180 110"
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="14"
                                strokeLinecap="round"
                            />
                            {/* Score arc */}
                            <path
                                d="M 20 110 A 80 80 0 0 1 180 110"
                                fill="none"
                                stroke={overallScore >= 90 ? '#34d399' : overallScore >= 80 ? '#fbbf24' : '#f87171'}
                                strokeWidth="14"
                                strokeLinecap="round"
                                strokeDasharray={`${(gaugeAngle / 180) * 251.3} 251.3`}
                                className="transition-all duration-1000"
                            />
                            {/* Score text */}
                            <text x="100" y="95" textAnchor="middle" className="fill-white text-3xl font-bold" fontSize="28">
                                {overallScore}%
                            </text>
                            <text x="100" y="115" textAnchor="middle" className="fill-gray-400 text-xs" fontSize="11">
                                AML Score
                            </text>
                        </svg>
                        <div className="flex gap-6 mt-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> Critical</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Warning</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"></span> Healthy</span>
                        </div>
                    </div>
                </div>

                {/* Transaction Volume Sparkline */}
                <div className="glass-panel p-6">
                    <h4 className="text-base font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp size={16} className="text-primary" />
                        Transaction Monitoring Volume (7d)
                    </h4>
                    <div className="flex flex-col items-center">
                        <svg viewBox="0 0 280 120" className="w-full h-32">
                            {/* Grid lines */}
                            {[0, 30, 60, 90].map(y => (
                                <line key={y} x1="30" y1={y + 10} x2="270" y2={y + 10} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                            ))}
                            {/* Area gradient */}
                            <defs>
                                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
                                </linearGradient>
                            </defs>
                            {/* Area fill */}
                            <path
                                d="M 30 80 L 70 65 L 110 72 L 150 45 L 190 38 L 230 52 L 270 30 L 270 100 L 30 100 Z"
                                fill="url(#sparkGrad)"
                            />
                            {/* Line */}
                            <polyline
                                points="30,80 70,65 110,72 150,45 190,38 230,52 270,30"
                                fill="none"
                                stroke="#06b6d4"
                                strokeWidth="2.5"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                            {/* Data points */}
                            {[[30, 80], [70, 65], [110, 72], [150, 45], [190, 38], [230, 52], [270, 30]].map(([x, y], i) => (
                                <circle key={i} cx={x} cy={y} r="3.5" fill="#06b6d4" stroke="#0f172a" strokeWidth="2" />
                            ))}
                            {/* X-axis labels */}
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                                <text key={day} x={30 + i * 40} y="115" textAnchor="middle" className="fill-gray-500" fontSize="9">{day}</text>
                            ))}
                        </svg>
                        <div className="flex items-center gap-2 mt-1 text-sm">
                            <TrendingUp size={14} className="text-emerald-400" />
                            <span className="text-emerald-400 font-medium">+23.4%</span>
                            <span className="text-gray-400">vs. last week</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Expand/Collapse Controls */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Shield size={18} className="text-primary" />
                    AML Evaluation Metric Layers
                </h3>
                <div className="flex gap-2">
                    <button onClick={expandAll} className="px-3 py-1.5 text-xs rounded-lg glass-panel-hover text-gray-300 hover:text-white uppercase tracking-wider font-bold">
                        Expand All
                    </button>
                    <button onClick={collapseAll} className="px-3 py-1.5 text-xs rounded-lg glass-panel-hover text-gray-300 hover:text-white uppercase tracking-wider font-bold">
                        Collapse All
                    </button>
                </div>
            </div>

            {/* Finance Metric Layers */}
            <div className="space-y-4">
                {mockFinanceEvaluationData.map((layer) => {
                    const isExpanded = expandedSections.has(layer.name)
                    const stats = getLayerStats(layer)
                    const layerInfo = layerNames[layer.name] || { title: layer.name, description: '', icon: Activity }
                    const LayerIcon = layerInfo.icon

                    return (
                        <div key={layer.name} className="glass-panel overflow-hidden border border-white/5">
                            {/* Layer Header */}
                            <button
                                onClick={() => toggleSection(layer.name)}
                                className={clsx(
                                    "w-full flex items-center justify-between px-5 py-6 transition-all",
                                    isExpanded ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                                )}
                            >
                                <div className="flex items-center gap-4 text-left">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                                        isExpanded ? 'bg-primary text-black' : 'bg-white/5 text-primary'
                                    )}>
                                        <LayerIcon size={20} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-lg">{layerInfo.title}</span>
                                            {layer.criticalConcern && (
                                                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded bg-error/20 text-error border border-error/30 flex items-center gap-1">
                                                    <AlertTriangle size={10} />
                                                    Critical
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-400 mt-0.5">{layerInfo.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="hidden sm:flex flex-col items-end">
                                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                            <span className="text-success">{stats.passing} Passed</span>
                                            {stats.failing > 0 && <span className="text-error">{stats.failing} Failed</span>}
                                        </div>
                                        <div className="flex h-1.5 w-24 bg-white/10 rounded-full mt-1 overflow-hidden">
                                            <div className="bg-success h-full" style={{ width: `${(stats.passing / stats.total) * 100}%` }} />
                                            <div className="bg-error h-full" style={{ width: `${(stats.failing / stats.total) * 100}%` }} />
                                        </div>
                                    </div>
                                    <div className="text-gray-500">
                                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                    </div>
                                </div>
                            </button>

                            {/* Critical Concern Alert */}
                            {isExpanded && layer.criticalConcern && (
                                <div className="mx-5 my-3 p-4 rounded-xl bg-error/10 border border-error/20 flex items-start gap-3">
                                    <AlertTriangle size={20} className="text-error mt-0.5" />
                                    <div>
                                        <h5 className="font-bold text-error">Security Constraint Violated</h5>
                                        <p className="text-sm text-gray-300 mt-1">{layer.criticalConcern}</p>
                                    </div>
                                </div>
                            )}

                            {/* Metrics */}
                            {isExpanded && (
                                <div className="px-5 pb-8 pt-4 space-y-4">
                                    {layer.metrics.map((metric) => (
                                        <div
                                            key={metric.name}
                                            className="group relative p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-all"
                                        >
                                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-semibold">{metric.name}</span>
                                                        <div className="group/tooltip relative">
                                                            <Info size={14} className="text-gray-500 cursor-help" />
                                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-black border border-white/10 rounded-xl text-xs text-gray-400 opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                                                                {metric.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-[2] flex flex-col gap-1.5">
                                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500">
                                                        <span>Value: {metric.unit === '$' ? `$${metric.value}` : `${metric.value}${metric.unit || ''}`}</span>
                                                        <span>Threshold: {metric.unit === '$' ? `$${metric.threshold}` : `${metric.threshold}${metric.unit || ''}`}</span>
                                                    </div>
                                                    <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
                                                        <div
                                                            className={clsx(
                                                                'absolute left-0 top-0 h-full rounded-full transition-all duration-1000',
                                                                metric.status === 'pass' && 'bg-emerald-500',
                                                                metric.status === 'fail' && 'bg-red-500',
                                                                metric.status === 'warning' && 'bg-amber-500',
                                                            )}
                                                            style={{
                                                                width: `${Math.min((metric.value / (metric.threshold * 1.5)) * 100, 100)}%`
                                                            }}
                                                        />
                                                        <div
                                                            className="absolute top-0 h-full w-0.5 bg-white/50"
                                                            style={{ left: `${(metric.threshold / (metric.threshold * 1.5)) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="w-24 text-right">
                                                    <span className={clsx(
                                                        'text-xl font-bold font-mono',
                                                        metric.status === 'pass' && 'text-emerald-400',
                                                        metric.status === 'fail' && 'text-red-400',
                                                        metric.status === 'warning' && 'text-amber-400',
                                                    )}>
                                                        {metric.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* NEW: Agent Evidence & Reasoning Traces */}
            <div className="glass-panel p-8 !mt-12 overflow-hidden relative">

                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <Cpu size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold">Investigation Evidence Traces</h3>
                            <p className="text-sm text-gray-400">Live Agent Reasoning & Action Log</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1 rounded bg-success/10 border border-success/30 text-success text-[10px] font-bold uppercase tracking-widest">
                            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                            Live Feed
                        </div>
                    </div>
                </div>

                <div className="space-y-4 font-mono">
                    {mockFinanceTraces.map((trace) => (
                        <div key={trace.id} className="group flex gap-4 p-4 rounded-xl hover:bg-white/[0.03] transition-colors border-l-2 border-transparent hover:border-primary">
                            <div className="flex flex-col items-center pt-1">
                                <span className="text-[10px] text-gray-500 font-bold mb-2">{trace.timestamp}</span>
                                <div className="w-0.5 flex-1 bg-white/5" />
                            </div>

                            <div className="flex-1 space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-sm">
                                        <span className="text-primary font-bold">{trace.agent}</span>
                                        <span className="text-gray-600">→</span>
                                        <span className="text-white px-2 py-0.5 bg-white/5 rounded border border-white/10">{trace.action}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-gray-500 uppercase">Confidence</span>
                                            <span className={clsx(
                                                "text-xs font-bold",
                                                trace.confidence > 0.95 ? 'text-success' : trace.confidence > 0.9 ? 'text-warning' : 'text-error'
                                            )}>{(trace.confidence * 100).toFixed(0)}%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3 bg-black/40 rounded-lg border border-white/5 group-hover:border-white/10 transition-colors">
                                    <p className="text-sm text-gray-300 leading-relaxed italic">"{trace.evidence}"</p>
                                </div>

                                <div className="flex items-center gap-4 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                                    <div className="flex items-center gap-1.5">
                                        <Terminal size={12} className="text-primary" />
                                        <span>Tool: {trace.toolUsed}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-success">
                                        <CheckCircle size={10} />
                                        <span>Verified Fact</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-8 border-t border-white/5 flex justify-center">
                    <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-primary transition-colors">
                        <MessageSquare size={14} />
                        View Full Reasoning Chain
                    </button>
                </div>
            </div>
        </div>
    )
}

export default FinanceMetricsPanel
