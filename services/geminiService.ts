
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private getAI() {
    // Correctly initialize GoogleGenAI with the API key from environment variables.
    return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  async analyzeFinance(transactions: any[]) {
    const ai = this.getAI();
    // Using gemini-3-pro-preview for complex reasoning tasks like financial analysis.
    const model = 'gemini-3-pro-preview';
    
    const summary = transactions.reduce((acc, curr) => {
      if (curr.type === 'income') acc.income += curr.amount;
      else acc.expense += curr.amount;
      return acc;
    }, { income: 0, expense: 0 });

    try {
      // Calling generateContent with the appropriate model and prompt.
      const response = await ai.models.generateContent({
        model,
        contents: `Bạn là chuyên gia tài chính cho Trung tâm Tiếng Trung Tân Phú. 
        Dữ liệu hiện tại: 
        - Tổng thu: ${summary.income.toLocaleString()}đ
        - Tổng chi: ${summary.expense.toLocaleString()}đ
        - Lợi nhuận: ${(summary.income - summary.expense).toLocaleString()}đ
        - Danh sách GD gần nhất: ${JSON.stringify(transactions.slice(-5))}

        Hãy phân tích sức khỏe tài chính và đưa ra 3 lời khuyên ngắn gọn (dưới 100 từ) giúp trung tâm tối ưu hóa lợi nhuận.`,
        config: {
          temperature: 0.4,
          // Removed maxOutputTokens to prevent response blocking when combined with thinking.
        }
      });
      // Correctly accessing the .text property of GenerateContentResponse.
      return response.text;
    } catch (error) {
      console.error("AI Analysis Error:", error);
      return "Không thể phân tích dữ liệu lúc này. Vui lòng kiểm tra lại sau.";
    }
  }

  async getChatResponse(message: string, context: any) {
    const ai = this.getAI();
    try {
      // Using gemini-3-pro-preview for smarter chat interactions based on system context.
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Bạn là trợ lý quản lý thông minh của Trung tâm Tiếng Trung Tân Phú. 
        Bối cảnh hệ thống: ${JSON.stringify(context)}. 
        Hãy trả lời câu hỏi của quản lý một cách chuyên nghiệp, ngắn gọn: ${message}`,
      });
      // Correctly accessing the .text property.
      return response.text;
    } catch (error) {
      console.error("Chat API Error:", error);
      return "Xin lỗi, tôi gặp sự cố khi xử lý yêu cầu.";
    }
  }
}
