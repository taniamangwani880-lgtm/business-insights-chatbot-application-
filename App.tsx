
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  LayoutDashboard, 
  MessageSquare, 
  TrendingUp, 
  Settings,
  Plus,
  Search,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Copy,
  CheckCircle2
} from 'lucide-react';
import { Message, BusinessData, KPI } from './types';
import { getBusinessInsights, parseChartData } from './services/geminiService';
import DataUploader from './components/DataUploader';
import ChartRenderer from './components/ChartRenderer';

const QUICK_ACTIONS = [
  "Summarize my sales performance",
  "Identify marketing anomalies",
  "How can I improve operational efficiency?",
  "What are the top profit drivers?"
];

const DEFAULT_KPIS: KPI[] = [
  { label: 'Total Revenue', value: '$45,280', change: 12.5, trend: 'up' },
  { label: 'Conversion Rate', value: '3.4%', change: -2.1, trend: 'down' },
  { label: 'Active Users', value: '1,284', change: 8.4, trend: 'up' },
  { label: 'Profit Margin', value: '24.2%', change: 1.2, trend: 'neutral' }
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm BizInsight AI. Upload your business data or ask me any question about your operations, sales, or strategy. How can I assist you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessData | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const rawResponse = await getBusinessInsights(text, messages, businessData || undefined);
      const { cleanText, chartData, chartType } = parseChartData(rawResponse);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: cleanText,
        timestamp: new Date(),
        chartData,
        chartType
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error while analyzing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">BizInsight AI</h1>
          </div>

          <button 
            onClick={() => setMessages([messages[0]])}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors shadow-sm mb-6"
          >
            <Plus className="w-4 h-4" />
            New Analysis
          </button>

          <nav className="space-y-1">
            <button 
              onClick={() => setShowDashboard(false)}
              className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${!showDashboard ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat Assistant
            </button>
            <button 
              onClick={() => setShowDashboard(true)}
              className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${showDashboard ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              KPI Dashboard
            </button>
            <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <TrendingUp className="w-4 h-4" />
              Predictive Insights
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="mb-4">
            <DataUploader 
              onDataLoaded={setBusinessData} 
              currentData={businessData}
              onClear={() => setBusinessData(null)}
            />
          </div>
          <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white md:bg-slate-50">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-800">
              {showDashboard ? 'Enterprise Dashboard' : 'AI Business Partner'}
            </h2>
            {businessData && (
              <span className="hidden sm:inline-block px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded uppercase tracking-wider">
                Live Data Connected
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search insights..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center text-slate-600">
              <User className="w-5 h-5" />
            </div>
          </div>
        </header>

        {showDashboard ? (
          /* Dashboard View */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {DEFAULT_KPIS.map((kpi, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{kpi.label}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${kpi.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {kpi.change > 0 ? '+' : ''}{kpi.change}%
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{kpi.value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Revenue Growth</h3>
                <ChartRenderer 
                  type="line" 
                  data={[
                    { label: 'Mon', value: 400 },
                    { label: 'Tue', value: 300 },
                    { label: 'Wed', value: 600 },
                    { label: 'Thu', value: 800 },
                    { label: 'Fri', value: 500 },
                    { label: 'Sat', value: 900 },
                    { label: 'Sun', value: 1000 },
                  ]} 
                />
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Market Share</h3>
                <ChartRenderer 
                  type="pie" 
                  data={[
                    { label: 'Direct', value: 45 },
                    { label: 'Organic', value: 30 },
                    { label: 'Paid', value: 15 },
                    { label: 'Social', value: 10 },
                  ]} 
                />
              </div>
            </div>
          </div>
        ) : (
          /* Chat View */
          <div className="flex-1 flex flex-col relative overflow-hidden bg-white md:bg-slate-50">
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6"
            >
              {messages.map((message) => (
                <div 
                  key={message.id} 
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} group animate-in fade-in slide-in-from-bottom-2`}
                >
                  <div className={`flex gap-4 max-w-[85%] md:max-w-[70%] ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${message.role === 'user' ? 'bg-slate-200' : 'bg-blue-600 text-white shadow-lg shadow-blue-200'}`}>
                      {message.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className="space-y-2">
                      <div className={`relative px-5 py-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                        message.role === 'user' 
                          ? 'bg-blue-600 text-white rounded-tr-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                      }`}>
                        <div className="whitespace-pre-wrap">
                          {message.content}
                        </div>
                        {message.chartData && (
                          <ChartRenderer data={message.chartData} type={message.chartType || 'bar'} />
                        )}
                        
                        <button 
                          onClick={() => copyToClipboard(message.content, message.id)}
                          className="absolute -right-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-slate-400 hover:text-slate-600"
                        >
                          {copiedId === message.id ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className={`text-[10px] text-slate-400 font-medium px-2 ${message.role === 'user' ? 'text-right' : ''}`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start animate-pulse">
                  <div className="flex gap-4 max-w-[70%]">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                    </div>
                    <div className="px-5 py-4 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></span>
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-8 bg-white md:bg-transparent border-t border-slate-100 md:border-none">
              <div className="max-w-4xl mx-auto space-y-4">
                {messages.length === 1 && !businessData && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
                    {QUICK_ACTIONS.map((action, i) => (
                      <button 
                        key={i}
                        onClick={() => handleSendMessage(action)}
                        className="text-left px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="relative group flex items-end gap-2">
                  <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all overflow-hidden p-1">
                    <textarea 
                      rows={1}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(input);
                        }
                      }}
                      placeholder="Ask me to analyze your revenue, find trends, or suggest next steps..."
                      className="w-full bg-transparent border-none focus:ring-0 text-slate-700 text-sm py-3 px-4 resize-none min-h-[48px]"
                    />
                  </div>
                  <button 
                    disabled={!input.trim() || isLoading}
                    onClick={() => handleSendMessage(input)}
                    className="flex-shrink-0 bg-blue-600 text-white p-3.5 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-[10px] text-center text-slate-400 font-medium pb-2">
                  BizInsight AI can make mistakes. Consider checking important information.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
