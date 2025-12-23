
import { GoogleGenAI, Type } from "@google/genai";
import { Message, BusinessData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `You are BizInsight AI, a world-class business intelligence analyst. 
Your goal is to provide clear, actionable business insights, summaries, and recommendations. 
When data is provided, analyze it for trends, anomalies, and key performance indicators. 
Explain complex financial or operational metrics in simple language.
If you suggest a chart, format your response to include data for visualization.
Always be professional, objective, and helpful. 
Suggest next steps or tactical actions where appropriate.`;

export const getBusinessInsights = async (
  prompt: string,
  chatHistory: Message[],
  contextData?: BusinessData
) => {
  const model = ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `
              Context Information (Uploaded Data):
              ${contextData ? `File: ${contextData.fileName}\nData Summary: ${contextData.summary}` : "No data file uploaded yet."}

              User Request: ${prompt}

              If the answer can be visualized as a trend or comparison, please format the response to include a JSON block with the following structure for chart rendering:
              \`\`\`json
              {
                "visualize": true,
                "type": "bar" | "line" | "pie",
                "data": [{ "label": "X", "value": 100 }, ...]
              }
              \`\`\`
            `
          }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 2000 }
    }
  });

  const response = await model;
  return response.text;
};

export const parseChartData = (text: string) => {
  const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
  const match = text.match(jsonRegex);
  if (match) {
    try {
      const data = JSON.parse(match[1]);
      if (data.visualize) {
        return {
          cleanText: text.replace(jsonRegex, '').trim(),
          chartData: data.data,
          chartType: data.type
        };
      }
    } catch (e) {
      console.error("Failed to parse chart data", e);
    }
  }
  return { cleanText: text, chartData: undefined, chartType: undefined };
};
