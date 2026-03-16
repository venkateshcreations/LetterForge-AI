/* LetterForge AI — Mock Data */
const MockData = {
  suggestedTopics: [
    'The rise of AI agents in 2026',
    'OpenAI DevDay recap — what\'s new',
    'Claude vs GPT: developer preferences',
    'Multi-agent orchestration patterns',
    'LLM fine-tuning at scale',
    'RAG architectures for enterprise',
    'AI-powered newsletter automation'
  ],
  barChartData: [72, 68, 75, 78, 82, 79, 84, 81, 86, 84, 88, 85, 82, 84, 86, 84, 88, 90, 87, 84, 86, 88, 85, 84, 86, 88, 84, 86, 84],
  analyticsData: {
    openRateTrend: (() => {
      const days = ['Mar 1','Mar 4','Mar 7','Mar 10','Mar 13','Mar 16','Mar 19','Mar 22','Mar 25','Mar 28','Mar 31'];
      return days.map((label, i) => ({ label, v: 72 + Math.sin(i * 0.7) * 6 + i * 0.8 + (Math.random() - 0.5) * 4 }));
    })(),
    issuePerf: [
      { label: '#11', v: 76 }, { label: '#12', v: 79 }, { label: '#13', v: 82 },
      { label: '#14', v: 80 }, { label: '#15', v: 85 }, { label: '#16', v: 84 },
      { label: '#17', v: 88 }, { label: '#18', v: 84 },
    ],
    radarData: [
      { label: 'Open Rate',   value: 84 },
      { label: 'Click Rate',  value: 68 },
      { label: 'Read Time',   value: 72 },
      { label: 'Scroll',      value: 67 },
      { label: 'Reply Rate',  value: 45 },
      { label: 'Share Rate',  value: 38 },
    ],
    subscriberActual: [
      { label: 'Nov', v: 8400 }, { label: 'Dec', v: 9100 }, { label: 'Jan', v: 10200 },
      { label: 'Feb', v: 11500 }, { label: 'Mar', v: 12840 },
    ],
    subscriberForecast: [
      { label: 'Mar', v: 12840, lo: 12840, hi: 12840 },
      { label: 'Apr', v: 14200, lo: 13600, hi: 14800 },
      { label: 'May', v: 15800, lo: 14700, hi: 16900 },
      { label: 'Jun', v: 17500, lo: 16000, hi: 19000 },
    ],
  },
  agents: [
    { id: 'trend', name: 'Trend Agent', status: 'active', color: '#34d399' },
    { id: 'editorial', name: 'Editorial Agent', status: 'active', color: '#38bdf8' },
    { id: 'research', name: 'Research Agent', status: 'active', color: '#a78bfa' },
    { id: 'writer', name: 'Writer Agent', status: 'active', color: '#fbbf24' },
    { id: 'media', name: 'Media Agent', status: 'active', color: '#fb7185' },
    { id: 'layout', name: 'Layout Agent', status: 'active', color: '#34d399' },
    { id: 'delivery', name: 'Delivery Agent', status: 'active', color: '#38bdf8' },
    { id: 'analytics', name: 'Analytics Agent', status: 'active', color: '#a78bfa' },
    { id: 'optimizer', name: 'Optimizer Agent', status: 'active', color: '#f5a623' }
  ],
  recentIssues: [
    { id: 18, title: 'GPT-5 Launch Signals', date: 'Today', status: 'Delivered' },
    { id: 17, title: 'Claude 4 Opus Deep Dive', date: 'Mar 12', status: 'Delivered' },
    { id: 16, title: 'AI Agent Architectures', date: 'Mar 10', status: 'Delivered' }
  ],
  trends: [
    { title: 'GPT-5 launch signals', source: 'Twitter', score: 92, velocity: '↑482%' },
    { title: 'OpenAI DevDay coverage', source: 'HackerNews', score: 88, velocity: '↑230%' },
    { title: 'Llama 4 benchmarks drop', source: 'Reddit', score: 85, velocity: '↑156%' },
    { title: 'Claude 4 MMLU leaderboard', source: 'ArXiv', score: 82, velocity: '↑98%' },
    { title: 'Agentic workflows adoption', source: 'TechCrunch', score: 79, velocity: '↑67%' }
  ],
  schedule: [
    { title: 'Weekly Digest', time: 'Mon 9:00 AM', next: 'Mar 18' },
    { title: 'Trend Alert', time: 'Wed 2:00 PM', next: 'Mar 20' },
    { title: 'AI Brief', time: 'Fri 10:00 AM', next: 'Mar 22' }
  ],
  sourceHealth: [
    { name: 'Reddit', status: 'ok', latency: '120ms' },
    { name: 'HackerNews', status: 'ok', latency: '80ms' },
    { name: 'Twitter/X', status: 'ok', latency: '200ms' },
    { name: 'ArXiv', status: 'ok', latency: '150ms' },
    { name: 'GitHub', status: 'ok', latency: '90ms' }
  ],
  workflows: [
    { id: 'wf1', name: 'Weekly AI Digest', trigger: 'Mon 9:00 AM', active: true },
    { id: 'wf2', name: 'Trend Spike Alert', trigger: 'Velocity > 300%', active: true },
    { id: 'wf3', name: 'Friday Brief', trigger: 'Fri 10:00 AM', active: false }
  ],
  subscribers: [
    { name: 'Alex Chen', email: 'alex@example.com', segment: 'Developers', openRate: '94%', joined: 'Jan 15', status: 'Active' },
    { name: 'Sam Wilson', email: 'sam@example.com', segment: 'Founders', openRate: '88%', joined: 'Feb 3', status: 'Active' },
    { name: 'Jordan Lee', email: 'jordan@example.com', segment: 'General', openRate: '76%', joined: 'Feb 20', status: 'Active' }
  ],
  abTests: [
    { name: 'Subject A vs B', winner: 'A', improvement: '+12%' },
    { name: 'Send Time Test', winner: '9 AM', improvement: '+8%' }
  ],
  topTopics: [
    { topic: 'AI Agents', score: 94 },
    { topic: 'LLMs', score: 89 },
    { topic: 'OpenAI', score: 87 }
  ]
};
