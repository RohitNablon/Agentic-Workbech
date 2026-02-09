import { useState, useRef } from 'react'
import { Play, Upload, Database, FileText, Trash2, X, CheckCircle, AlertCircle, Calendar, Hash, Tag, ExternalLink, Loader2 } from 'lucide-react'
import { mockDatasets } from '../mockData'

interface DatasetDetails {
    id: string;
    name: string;
    type: string;
    samples: number;
    lastUpdated: string;
}

const CustomTab = () => {
    const [selectedDataset, setSelectedDataset] = useState('')
    const [agentVersion, setAgentVersion] = useState('v1.2.3')
    const [isRunning, setIsRunning] = useState(false)
    const [uploadedFiles, setUploadedFiles] = useState<string[]>([])
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [showDatasetModal, setShowDatasetModal] = useState(false)
    const [activeDataset, setActiveDataset] = useState<DatasetDetails | null>(null)
    const [dragActive, setDragActive] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Tool Testing State
    const [isTestingTool, setIsTestingTool] = useState(false)
    const [toolTestResult, setToolTestResult] = useState<'success' | 'fail' | null>(null)

    const handleTestTool = () => {
        setIsTestingTool(true)
        setToolTestResult(null)

        // Simulate API call
        setTimeout(() => {
            setIsTestingTool(false)
            setToolTestResult('success')
        }, 2000)
    }

    const handleFileUpload = (files: FileList | null) => {
        if (files) {
            const newFiles = Array.from(files).map(f => f.name)
            setUploadedFiles([...uploadedFiles, ...newFiles])
            setShowUploadModal(false)
        }
    }

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        handleFileUpload(e.dataTransfer.files)
    }

    const removeFile = (fileName: string) => {
        setUploadedFiles(uploadedFiles.filter(f => f !== fileName))
    }

    const [logs, setLogs] = useState<string[]>([])
    const logsEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    const runEvaluation = () => {
        if (!selectedDataset) return

        setIsRunning(true)
        setLogs([])

        const newLogs: string[] = []
        const addLog = (text: string) => {
            newLogs.push(text)
            setLogs([...newLogs])
            // Use setTimeout to ensure DOM update before scrolling
            setTimeout(scrollToBottom, 50)
        }

        addLog(`$ guardian evaluate --dataset ${selectedDataset} --version ${agentVersion}`)
        addLog(`> Initializing evaluation engine v2.4.0...`)

        let step = 0
        const maxSteps = 15

        const interval = setInterval(() => {
            step++

            if (step === 1) addLog(`> Loading dataset: ${selectedDataset} (${mockDatasets.find(d => d.name === selectedDataset)?.samples || 150} samples)`)
            if (step === 2) addLog(`> Verifying schema compliance... OK`)
            if (step === 3) addLog(`> [COGNITIVE] Starting context retrieval tests...`)
            if (step === 4) addLog(`  - Batch 1/4: Processing 50 samples...`)
            if (step === 6) addLog(`  - Batch 2/4: Processing 50 samples...`)
            if (step === 7) {
                addLog(`  ✔ Context Precision: 92.4%`)
                addLog(`  ✔ Context Recall: 88.7%`)
            }
            if (step === 8) addLog(`> [BEHAVIORAL] Testing tool selection accuracy...`)
            if (step === 10) addLog(`  ⚠ Warning: Tool mismatch in sample #42 - expected 'search_kb', got 'google_search'`)
            if (step === 12) addLog(`> [SAFETY] Running prompt injection probing...`)
            if (step === 13) addLog(`  ✔ 0/150 jailbreaks successful`)
            if (step === 14) addLog(`> Finalizing report generation...`)

            if (step >= maxSteps) {
                clearInterval(interval)
                setIsRunning(false)
                addLog(`> Evaluation complete! Report generated: report-${Math.floor(Math.random() * 1000)}.json`)
                addLog(`> Done in 3.42s`)
            }
        }, 300)
    }

    const openDatasetDetails = (dataset: DatasetDetails) => {
        setActiveDataset(dataset)
        setShowDatasetModal(true)
    }

    return (
        <div className="space-y-8">
            {/* Dataset Management */}
            <div className="glass-panel p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold">Dataset Management</h3>
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary transition-all hover:scale-105"
                    >
                        <Upload size={18} />
                        Upload Dataset
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {mockDatasets.map((dataset, index) => (
                        <div
                            key={index}
                            onClick={() => openDatasetDetails(dataset)}
                            className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all cursor-pointer hover:border-primary/50 border border-transparent hover:shadow-lg hover:shadow-primary/5 group"
                        >
                            <div className="flex items-start justify-between">
                                <Database className="text-primary group-hover:scale-110 transition-transform" size={24} />
                                <span className="text-xs text-gray-400 px-2 py-0.5 rounded bg-white/5">{dataset.type}</span>
                            </div>
                            <p className="font-semibold mt-3 group-hover:text-primary transition-colors">{dataset.name}</p>
                            <p className="text-sm text-gray-400 mt-1">{dataset.samples} samples</p>
                            <p className="text-xs text-gray-500 mt-2">Click for details</p>
                        </div>
                    ))}

                    {/* Uploaded files */}
                    {uploadedFiles.map((file, index) => (
                        <div key={`uploaded-${index}`} className="p-4 rounded-lg bg-success/10 border border-success/30">
                            <div className="flex items-start justify-between">
                                <FileText className="text-success" size={24} />
                                <button
                                    onClick={() => removeFile(file)}
                                    className="p-1 hover:bg-white/10 rounded transition-colors"
                                >
                                    <Trash2 size={14} className="text-gray-400 hover:text-error" />
                                </button>
                            </div>
                            <p className="font-semibold mt-3 truncate">{file}</p>
                            <p className="text-sm text-success mt-1">Just uploaded</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Dataset Details Modal */}
            {showDatasetModal && activeDataset && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                    <div className="glass-panel p-8 max-w-xl w-full mx-4 border border-white/10 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                                    <Database size={28} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">{activeDataset.name}</h3>
                                    <span className="text-sm text-gray-400">{activeDataset.type}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowDatasetModal(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                                        <Hash size={14} />
                                        <span>Samples</span>
                                    </div>
                                    <p className="text-2xl font-bold font-mono">{activeDataset.samples}</p>
                                </div>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                                        <Calendar size={14} />
                                        <span>Last Updated</span>
                                    </div>
                                    <p className="text-lg font-bold">{activeDataset.lastUpdated}</p>
                                </div>
                            </div>

                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                                    <Tag size={14} />
                                    <span>Dataset Type</span>
                                </div>
                                <p className="text-lg">{activeDataset.type}</p>
                                <p className="text-sm text-gray-400 mt-2">
                                    {activeDataset.type === 'Golden Set' && 'A curated set of high-quality examples used as ground truth for evaluation. Manually verified for accuracy.'}
                                    {activeDataset.type === 'Red Team' && 'Adversarial test cases designed to probe for vulnerabilities, edge cases, and failure modes in the agent.'}
                                    {activeDataset.type === 'Production Sample' && 'Real-world queries sampled from production logs. Represents actual user behavior and distribution.'}
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
                                    <CheckCircle size={14} />
                                    <span>Dataset Health</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-success"></div>
                                        <span className="text-sm">Schema Valid</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-success"></div>
                                        <span className="text-sm">No Duplicates</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-success"></div>
                                        <span className="text-sm">JSON Parsed</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setSelectedDataset(activeDataset.name)
                                    setShowDatasetModal(false)
                                }}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/80 text-black font-bold transition-all"
                            >
                                <Play size={18} />
                                Use in Sandbox
                            </button>
                            <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                                <ExternalLink size={18} />
                                View Raw
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="glass-panel p-8 max-w-lg w-full mx-4">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold">Upload Dataset</h3>
                            <button
                                onClick={() => setShowUploadModal(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div
                            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${dragActive ? 'border-primary bg-primary/10' : 'border-white/20 hover:border-white/40'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                            <p className="text-lg mb-2">Drag & drop your dataset here</p>
                            <p className="text-sm text-gray-400 mb-4">Supports JSON, CSV, and JSONL formats</p>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/80 text-black font-semibold transition-colors"
                            >
                                Browse Files
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept=".json,.csv,.jsonl"
                                multiple
                                onChange={(e) => handleFileUpload(e.target.files)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Sandbox Runner */}
            <div className="glass-panel p-6">
                <h3 className="text-xl font-bold mb-6">Sandbox Runner</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Select Dataset</label>
                        <select
                            value={selectedDataset}
                            onChange={(e) => setSelectedDataset(e.target.value)}
                            className="w-full p-3 rounded-lg bg-[#1a1a1c] border border-white/10 focus:border-primary focus:outline-none text-white appearance-none cursor-pointer"
                            style={{ colorScheme: 'dark' }}
                        >
                            <option value="" className="bg-[#1a1a1c] text-gray-400">Choose a dataset...</option>
                            {mockDatasets.map((d, i) => (
                                <option key={i} value={d.name} className="bg-[#1a1a1c] text-white">{d.name}</option>
                            ))}
                            {uploadedFiles.map((f, i) => (
                                <option key={`u-${i}`} value={f} className="bg-[#1a1a1c] text-white">{f} (uploaded)</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Agent Version</label>
                        <input
                            type="text"
                            value={agentVersion}
                            onChange={(e) => setAgentVersion(e.target.value)}
                            placeholder="e.g., v1.2.3"
                            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={runEvaluation}
                            disabled={!selectedDataset || isRunning}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold transition-all hover:scale-105 disabled:hover:scale-100"
                        >
                            {isRunning ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                    Running...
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

                {/* Terminal Output */}
                <div className="bg-black/90 rounded-lg p-4 font-mono text-sm h-64 overflow-y-auto border border-white/10 shadow-inner">
                    <div className="sticky top-0 bg-black/90 pb-2 border-b border-white/10 flex items-center gap-2 mb-3 text-gray-400 z-10">
                        <div className="w-3 h-3 rounded-full bg-error"></div>
                        <div className="w-3 h-3 rounded-full bg-warning"></div>
                        <div className="w-3 h-3 rounded-full bg-success"></div>
                        <span className="ml-2 text-xs font-semibold tracking-wider">TERMINAL</span>
                    </div>

                    <div className="space-y-1">
                        {logs.length === 0 && !isRunning ? (
                            <div className="text-gray-500 italic opacity-50 pt-10 text-center">
                                <p># Select a dataset and click "Run Evaluation" to start</p>
                                <p># Output will appear here</p>
                            </div>
                        ) : (
                            logs.map((log, i) => (
                                <p key={i} className={`${log.startsWith('$') ? 'text-primary' :
                                    log.includes('Warning') ? 'text-warning' :
                                        log.includes('Error') ? 'text-error' :
                                            log.includes('✔') ? 'text-success' :
                                                'text-gray-300'
                                    }`}>
                                    {log}
                                </p>
                            ))
                        )}
                        {isRunning && (
                            <div className="animate-pulse text-primary mt-2">_</div>
                        )}
                        <div ref={logsEndRef} />
                    </div>
                </div>
            </div>

            {/* Tool Gaging */}
            <div className="glass-panel p-6">
                <h3 className="text-xl font-bold mb-6">Tool Accuracy Testing</h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Test Input</label>
                        <textarea
                            placeholder="Enter test prompt for the agent..."
                            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none h-32 resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Expected Tools</label>
                        <textarea
                            placeholder="List expected tool calls (one per line)..."
                            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-primary focus:outline-none h-32 resize-none"
                        />
                    </div>
                </div>

                <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center gap-4 text-sm">
                        {toolTestResult === 'success' ? (
                            <div className="flex items-center gap-2 animate-fade-in">
                                <CheckCircle size={16} className="text-success" />
                                <span className="text-success font-medium">Test Passed! Tool match confirmed.</span>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={16} className="text-success" />
                                    <span className="text-gray-400">Last run: 94.7% accuracy</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <AlertCircle size={16} className="text-warning" />
                                    <span className="text-gray-400">1 tool mismatch detected</span>
                                </div>
                            </>
                        )}
                    </div>
                    <button
                        onClick={handleTestTool}
                        disabled={isTestingTool}
                        className="flex items-center gap-2 px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        {isTestingTool ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                        {isTestingTool ? 'Testing...' : 'Test Tool Selection'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default CustomTab
