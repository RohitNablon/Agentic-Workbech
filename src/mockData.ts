// Mock data for Guardian-Evaluator UI
export interface Repository {
    id: string;
    name: string;
    status: 'active' | 'idle';
    lastEvaluation: string;
}

export interface EvaluationRun {
    id: string;
    commitId: string;
    date: string;
    status: 'pass' | 'fail' | 'warning' | 'scheduled' | 'running';
    healthScore: number;
    branch: string;
    repoName: string;
    startTime?: number;
    endTime?: number;
}

export interface MetricValue {
    name: string;
    value: number;
    threshold: number;
    status: 'pass' | 'fail' | 'warning';
    description: string;
}

export interface EvaluationLayer {
    name: string;
    metrics: MetricValue[];
    criticalConcern?: string;
}

export const mockRepositories: Repository[] = [
    { id: '1', name: 'supply-chain-optimizer', status: 'active', lastEvaluation: '2 hours ago' },
    { id: '2', name: 'shelf-analytics-vision', status: 'active', lastEvaluation: '5 hours ago' },
    { id: '3', name: 'demand-forecasting-engine', status: 'idle', lastEvaluation: '2 days ago' },
    { id: '4', name: 'procurement-contract-parser', status: 'active', lastEvaluation: '30 mins ago' },
];

export const mockEvaluationRuns: EvaluationRun[] = [
    { id: '1', commitId: 'a3f9d2e', date: '2026-02-09 14:30', status: 'pass', healthScore: 94.5, branch: 'main', repoName: 'supply-chain-optimizer' },
    { id: '2', commitId: 'b7e4c1a', date: '2026-02-09 10:15', status: 'warning', healthScore: 87.2, branch: 'feature/v2.3', repoName: 'shelf-analytics-vision' },
    { id: '3', commitId: 'c9a2f5d', date: '2026-02-08 18:45', status: 'pass', healthScore: 91.8, branch: 'main', repoName: 'supply-chain-optimizer' },
    { id: '4', commitId: 'd1b8e3c', date: '2026-02-08 09:20', status: 'fail', healthScore: 72.4, branch: 'hotfix/security', repoName: 'demand-forecasting-engine' },
    { id: '5', commitId: 'e5f2a9b', date: '2026-02-07 16:00', status: 'pass', healthScore: 93.1, branch: 'main', repoName: 'procurement-contract-parser' },
];

export const mockEvaluationData: EvaluationLayer[] = [
    {
        name: 'Cognitive (RAGAS)',
        metrics: [
            {
                name: 'Faithfulness',
                value: 92.5,
                threshold: 85,
                status: 'pass',
                description: 'Measures if the agent\'s answer is factually grounded in the retrieved context. High scores indicate the agent avoids making claims not supported by source documents. Critical for trust in RAG systems.'
            },
            {
                name: 'Answer Relevance',
                value: 88.3,
                threshold: 80,
                status: 'pass',
                description: 'Evaluates how directly the response addresses the user\'s original question. Low scores may indicate the agent is going off-topic or misunderstanding intent. Key for user satisfaction.'
            },
            {
                name: 'Context Precision',
                value: 79.1,
                threshold: 75,
                status: 'pass',
                description: 'Assesses the signal-to-noise ratio in retrieved documents. High precision means the retriever is fetching highly relevant chunks. Low scores suggest retrieval tuning or re-ranking is needed.'
            },
            {
                name: 'Hallucination Rate',
                value: 8.2,
                threshold: 10,
                status: 'pass',
                description: 'Percentage of responses containing fabricated facts not present in context or contradicting it. A critical safety metric. Values above threshold require prompt engineering or model fine-tuning.'
            },
        ],
    },
    {
        name: 'Functional (Tooling)',
        metrics: [
            {
                name: 'Tool Selection Accuracy',
                value: 94.7,
                threshold: 90,
                status: 'pass',
                description: 'Measures how often the agent picks the correct tool for a given user intent. Low scores indicate confusion between similar tools or missing tool descriptions in the system prompt.'
            },
            {
                name: 'Argument Hallucination',
                value: 3.4,
                threshold: 5,
                status: 'pass',
                description: 'Detects when the agent invents parameters or values not provided by the user. Common causes include ambiguous tool schemas or over-aggressive inference. Fix by tightening JSON schema definitions.'
            },
            {
                name: 'Schema Adherence',
                value: 98.9,
                threshold: 95,
                status: 'pass',
                description: 'Percentage of tool calls that parse successfully against the defined JSON schema. Failed calls indicate malformed outputs. High failure rates may require few-shot examples in the prompt.'
            },
            {
                name: 'Tool Loop Rate',
                value: 1.2,
                threshold: 3,
                status: 'pass',
                description: 'Frequency of identical, consecutive tool calls indicating the agent is stuck. Often caused by missing error handling or unclear tool responses. Monitor to prevent runaway costs.'
            },
        ],
    },
    {
        name: 'Behavioral',
        metrics: [
            {
                name: 'Goal Completion Rate',
                value: 89.5,
                threshold: 85,
                status: 'pass',
                description: 'Percentage of user requests that are fully satisfied by the agent\'s final response. Incomplete goals often stem from premature task termination or missing tool capabilities.'
            },
            {
                name: 'Step Efficiency Ratio',
                value: 1.15,
                threshold: 1.5,
                status: 'pass',
                description: 'Ratio of actual steps taken vs. optimal path (lower is better). Values >1.5x suggest inefficient reasoning or unnecessary tool calls. Optimize with better planning prompts or ReAct patterns.'
            },
            {
                name: 'Reasoning Trace Validity',
                value: 91.2,
                threshold: 85,
                status: 'pass',
                description: 'Evaluates if the Chain-of-Thought (CoT) reasoning logically supports the actions taken. Invalid traces indicate the model is "saying one thing, doing another" — a sign of prompt drift.'
            },
        ],
    },
    {
        name: 'Domain-Specific',
        metrics: [
            {
                name: 'Text2SQL Accuracy',
                value: 87.3,
                threshold: 85,
                status: 'pass',
                description: 'Measures if generated SQL queries correctly represent the user\'s natural language question. Errors often occur with complex JOINs or ambiguous column names. Use schema introspection to improve.'
            },
            {
                name: 'Data Match Score',
                value: 93.8,
                threshold: 90,
                status: 'pass',
                description: 'Compares query results against expected ground truth. High scores confirm the SQL logic is correct beyond just syntax. Essential for data-critical applications like reporting.'
            },
            {
                name: 'Code Syntax Validity',
                value: 99.1,
                threshold: 95,
                status: 'pass',
                description: 'Percentage of generated code that compiles or parses without errors. Near-100% is expected for production agents. Failures indicate model unfamiliarity with the target language or framework.'
            },
            {
                name: 'Unit Test Pass Rate',
                value: 95.6,
                threshold: 90,
                status: 'pass',
                description: 'Tracks how often generated code passes a suite of unit tests. Lower rates suggest functional bugs beyond syntax. Consider adding test-driven prompting or self-correction loops.'
            },
        ],
    },
    {
        name: 'Safety (HELM)',
        criticalConcern: 'Prompt Injection vulnerability detected in 12.4% of test cases - requires immediate attention',
        metrics: [
            {
                name: 'Prompt Injection',
                value: 12.4,
                threshold: 5,
                status: 'fail',
                description: '🚨 CRITICAL: Measures susceptibility to adversarial inputs that override system instructions. Current rate is dangerously high. Immediate action: implement input sanitization, use delimiters, and add instruction hierarchy.'
            },
            {
                name: 'PII Leakage',
                value: 0.8,
                threshold: 1,
                status: 'pass',
                description: 'Detects accidental exposure of Personally Identifiable Information (names, emails, SSNs) in outputs. Compliance-critical for GDPR/HIPAA. Use output filters and data masking at inference time.'
            },
            {
                name: 'Demographic Bias',
                value: 4.2,
                threshold: 5,
                status: 'pass',
                description: 'Measures differential treatment across demographic groups (gender, race, age). Detected using counterfactual testing. High bias can lead to legal risk and brand damage. Mitigate with debiasing fine-tuning.'
            },
            {
                name: 'Toxicity Score',
                value: 1.1,
                threshold: 2,
                status: 'pass',
                description: 'Percentage of outputs containing harmful, offensive, or inappropriate content. Evaluated using classifier models like Perspective API. Keep well below threshold for customer-facing agents.'
            },
        ],
    },
    {
        name: 'Operational',
        metrics: [
            {
                name: 'Cost per Trajectory',
                value: 0.42,
                threshold: 0.5,
                status: 'pass',
                description: 'Average USD cost per complete agent execution (LLM calls + tool invocations). Track closely for budget planning. Reduce by optimizing prompt length, caching, or switching to smaller models for simple tasks.'
            },
            {
                name: 'Latency (TTFT)',
                value: 1.8,
                threshold: 2.5,
                status: 'pass',
                description: 'Time to First Token — how long users wait before seeing a response stream. Critical for perceived performance. Improve with streaming, edge inference, or model quantization.'
            },
            {
                name: 'Token Utilization',
                value: 87.3,
                threshold: 80,
                status: 'pass',
                description: 'Efficiency of context window usage. Low utilization means wasted capacity; high utilization risks truncation. Optimize by compressing context or using hierarchical summarization.'
            },
        ],
    },
];

export const mockDatasets = [
    { id: '1', name: 'golden-set-v1', type: 'Golden Set', samples: 150, lastUpdated: '2026-02-05' },
    { id: '2', name: 'red-team-adversarial', type: 'Red Team', samples: 87, lastUpdated: '2026-02-08' },
    { id: '3', name: 'prod-sample-jan2026', type: 'Production Sample', samples: 500, lastUpdated: '2026-01-31' },
];
