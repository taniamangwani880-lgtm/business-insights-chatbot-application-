
export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  chartData?: any[];
  chartType?: 'line' | 'bar' | 'pie';
}

export interface BusinessData {
  headers: string[];
  rows: any[];
  summary: string;
  fileName: string;
}

export interface KPI {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}
