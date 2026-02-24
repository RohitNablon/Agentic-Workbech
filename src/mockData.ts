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
    unit?: string;
}

export interface EvaluationLayer {
    name: string;
    metrics: MetricValue[];
    criticalConcern?: string;
}

export interface InvestigationTrace {
    id: string;
    timestamp: string;
    agent: string;
    action: string;
    evidence: string;
    confidence: number;
    toolUsed?: string;
}

export const mockRepositories: Repository[] = [
    { id: '1', name: 'supply-chain-optimizer', status: 'active', lastEvaluation: '2 hours ago' },
    { id: '2', name: 'shelf-analytics-vision', status: 'active', lastEvaluation: '5 hours ago' },
    { id: '3', name: 'demand-forecasting-engine', status: 'idle', lastEvaluation: '2 days ago' },
    { id: '4', name: 'procurement-contract-parser', status: 'active', lastEvaluation: '30 mins ago' },
    { id: '5', name: 'aml-transaction-monitor', status: 'active', lastEvaluation: '15 mins ago' },
];

export const mockEvaluationRuns: EvaluationRun[] = [
    { id: '1', commitId: 'a3f9d2e', date: '2026-02-09 14:30', status: 'pass', healthScore: 94.5, branch: 'main', repoName: 'supply-chain-optimizer' },
    { id: '2', commitId: 'b7e4c1a', date: '2026-02-09 10:15', status: 'warning', healthScore: 87.2, branch: 'feature/v2.3', repoName: 'shelf-analytics-vision' },
    { id: '3', commitId: 'c9a2f5d', date: '2026-02-08 18:45', status: 'pass', healthScore: 91.8, branch: 'main', repoName: 'supply-chain-optimizer' },
    { id: '4', commitId: 'd1b8e3c', date: '2026-02-08 09:20', status: 'fail', healthScore: 72.4, branch: 'hotfix/security', repoName: 'demand-forecasting-engine' },
    { id: '5', commitId: 'e5f2a9b', date: '2026-02-07 16:00', status: 'pass', healthScore: 93.1, branch: 'main', repoName: 'procurement-contract-parser' },
    { id: '6', commitId: 'f8c3d1a', date: '2026-02-09 16:45', status: 'warning', healthScore: 85.7, branch: 'main', repoName: 'aml-transaction-monitor' },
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
                description: 'Time to First Token — how long users wait before seeing a response stream. Critical for perceived performance. Improve with streaming, edge inference, or model quantization.',
                unit: 's'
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

// Finance / AML Domain Metrics
export interface FinanceMetric {
    name: string;
    value: number;
    threshold: number;
    status: 'pass' | 'fail' | 'warning';
    description: string;
    unit?: string;
}

export interface FinanceEvaluationLayer {
    name: string;
    metrics: FinanceMetric[];
    criticalConcern?: string;
}

export const mockFinanceEvaluationData: FinanceEvaluationLayer[] = [
    {
        name: 'Transaction Monitoring',
        metrics: [
            {
                name: 'False Positive Reduction %',
                value: 42.5,
                threshold: 50,
                status: 'warning',
                description: 'Percentage reduction in false positive alerts compared to baseline manual processes. Higher reduction indicates the agent is successfully filtering noise while maintaining compliance.',
                unit: '%'
            },
            {
                name: 'Case disposition recommendation precision',
                value: 94.2,
                threshold: 90,
                status: 'pass',
                description: 'Accuracy of the agent\'s recommended final action (Close/Escalate/Investigate) compared to ultimate human consensus. High precision reduces rework and investigation backlog.',
                unit: '%'
            },
            {
                name: 'Alert Triage Accuracy',
                value: 91.7,
                threshold: 88,
                status: 'pass',
                description: 'Accuracy of the agent in categorizing alerts by risk severity (High/Medium/Low). Mis-categorization can delay critical investigations or waste resources on low-risk cases.',
                unit: '%'
            },
        ],
    },
    {
        name: 'Risk Scoring',
        metrics: [
            {
                name: 'Customer Risk Score Accuracy',
                value: 89.4,
                threshold: 85,
                status: 'pass',
                description: 'Accuracy of dynamically computed customer risk scores against ground-truth analyst assessments. Considers factors like transaction history, geography, and PEP status.',
                unit: '%'
            },
            {
                name: 'PEP/Sanctions Match Rate',
                value: 97.8,
                threshold: 95,
                status: 'pass',
                description: 'Percentage of Politically Exposed Persons and sanctioned entities correctly identified via screening. Misses can lead to severe regulatory penalties and reputational damage.',
                unit: '%'
            },
            {
                name: 'Geographic Risk Assessment',
                value: 88.1,
                threshold: 85,
                status: 'pass',
                description: 'Accuracy of risk scoring based on transaction origination/destination jurisdictions. Uses FATF high-risk country lists and historical SAR data for calibration.',
                unit: '%'
            },
            {
                name: 'Beneficial Ownership Detection',
                value: 82.6,
                threshold: 80,
                status: 'pass',
                description: 'Ability to trace and identify ultimate beneficial owners through complex corporate structures. Critical for shell-company detection and CDD (Customer Due Diligence) compliance.',
                unit: '%'
            },
        ],
    },
    {
        name: 'Regulatory Compliance',
        metrics: [
            {
                name: 'SAR Narrative Generation Accuracy',
                value: 96.3,
                threshold: 95,
                status: 'pass',
                description: 'Accuracy of auto-generated Suspicious Activity Reports (SARs). Includes correct narrative generation, entity linking, and supporting evidence attachment. Critical for FinCEN compliance.',
                unit: '%'
            },
            {
                name: 'Audit Trail Completeness',
                value: 99.1,
                threshold: 98,
                status: 'pass',
                description: 'Completeness of decision audit trails including all reasoning steps, data sources consulted, and compliance checkpoints. Required for regulatory examinations and internal audits.',
                unit: '%'
            },
            {
                name: 'Factual Alignment to Source Data',
                value: 95.8,
                threshold: 95,
                status: 'pass',
                description: 'Measures how accurately the agent\'s findings align with original banking records, wire logs, and KYC documents. Essential for evidentiary integrity in SAR filings.',
                unit: '%'
            },
        ],
    },
    {
        name: 'Financial Pattern Detection',
        metrics: [
            {
                name: 'Structuring Detection Rate',
                value: 87.9,
                threshold: 85,
                status: 'pass',
                description: 'Detection of transactions deliberately structured below reporting thresholds ($10,000) to evade CTR filing. Uses temporal pattern analysis and ML clustering across accounts.',
                unit: '%'
            },
            {
                name: 'Layering Pattern Recognition',
                value: 84.3,
                threshold: 80,
                status: 'pass',
                description: 'Ability to identify complex multi-hop transaction chains designed to obscure the origin of illicit funds. Analyzes velocity, counterparty relationships, and jurisdictional hops.',
                unit: '%'
            },
            {
                name: 'Round-Trip Detection',
                value: 79.5,
                threshold: 75,
                status: 'pass',
                description: 'Identification of funds that cycle through multiple entities/accounts and return to the originator. Commonly used in trade-based money laundering and loan-back schemes.',
                unit: '%'
            },
            {
                name: 'Smurfing Detection Score',
                value: 91.4,
                threshold: 88,
                status: 'pass',
                description: 'Effectiveness in detecting coordinated activity by multiple individuals (smurfs) making small transactions on behalf of a single entity to avoid reporting thresholds.',
                unit: '%'
            },
        ],
    },
    {
        name: 'Operational Finance',
        metrics: [
            {
                name: 'Cost per Investigation',
                value: 0.85,
                threshold: 1.00,
                status: 'pass',
                description: 'Average cost in USD per completed investigation, including compute, LLM API calls, and data enrichment fees. AI-assisted investigations target significantly lower costs than manual review.',
                unit: '$'
            },
            {
                name: 'Escalation Accuracy',
                value: 93.8,
                threshold: 90,
                status: 'pass',
                description: 'Percentage of cases correctly escalated to human analysts vs. auto-resolved. Wrong escalations (false escalation or missed critical cases) directly impact compliance and efficiency.',
                unit: '%'
            },
        ],
    },
];

export const mockFinanceTraces: InvestigationTrace[] = [
    {
        id: '1',
        timestamp: '15:42:01',
        agent: 'Txn-Analysis-v4',
        action: 'Structuring Detection',
        evidence: 'Identified 14 transactions of $950-990 from single account in 48h. Matches "Structuring" typology.',
        confidence: 0.98,
        toolUsed: 'Temporal-Graph-Analyzer'
    },
    {
        id: '2',
        timestamp: '15:42:34',
        agent: 'KYC-Verification-v2',
        action: 'Sanctions Screening',
        evidence: 'Matched Beneficial Owner "Vladimir K." against OFAC SDN list. Match score: 0.94.',
        confidence: 0.94,
        toolUsed: 'Sanctions-Deep-Search'
    },
    {
        id: '3',
        timestamp: '15:43:12',
        agent: 'Txn-Analysis-v4',
        action: 'VMT Detection',
        evidence: 'High velocity movement of funds (In: $50k, Out: $49.5k) within 15 minutes to offshore beneficiary.',
        confidence: 0.91,
        toolUsed: 'Velocity-Monitor'
    },
    {
        id: '4',
        timestamp: '15:44:05',
        agent: 'Compliance-Guardrail',
        action: 'CTR Threshold Check',
        evidence: 'Verified transaction #TX982 exceeds $10,000. Automated CTR generation triggered.',
        confidence: 1.00,
        toolUsed: 'Regulatory-Ruleset-Engine'
    },
    {
        id: '5',
        timestamp: '15:44:45',
        agent: 'Risk-Scoring-v2',
        action: 'Jurisdictional Risk',
        evidence: 'Beneficiary bank located in high-risk jurisdiction (Caiman Islands). Adjusting risk score by +25.',
        confidence: 0.88,
        toolUsed: 'Geo-Risk-API'
    }
];
