import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export class AIService {
  static async generateQuestions(resumeText: string, type: string, count: number = 5): Promise<string[]> {
    const prompt = `
      You are an expert technical interviewer.
      Based on the following resume and interview type, generate ${count} technical interview questions.
      
      Resume:
      ${resumeText.substring(0, 3000)}
      
      Interview Type: ${type}
      
      Return ONLY a JSON array of strings, e.g. ["Question 1", "Question 2"].
      Do not include markdown formatting like \`\`\`json.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Gemini Generate Questions Raw Response:', text); // Debug log

      // Clean up the response if it contains markdown code blocks
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const jsonMatch = cleanedText.match(/\[.*\]/s);
      if (!jsonMatch) {
          console.error('Failed to find JSON array in response');
          throw new Error('Invalid response format');
      }
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('Error generating questions:', error);
      // Return fallback only if absolutely necessary, but log the error visibly
      return ['Tell me about yourself.', 'What are your strengths?', 'Describe a challenging project.', 'How do you handle conflict?', 'Where do you see yourself in 5 years?'];
    }
  }

  static async analyzeAnswer(question: string, answer: string): Promise<{ feedback: string; score: number }> {
    const prompt = `
      Question: ${question}
      Candidate Answer: ${answer}
      
      Analyze the answer. Provide constructive feedback and a score from 1-10.
      Return ONLY a JSON object: { "feedback": "string", "score": number }.
      Do not include markdown formatting like \`\`\`json.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      console.log('Gemini Analyze Answer Raw Response:', text); // Debug log

      // Clean up the response if it contains markdown code blocks
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      const jsonMatch = cleanedText.match(/\{.*\}/s);
      if (!jsonMatch) {
          console.error('Failed to find JSON object in response');
          throw new Error('Invalid response format');
      }
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('Error analyzing answer:', error);
      return { feedback: 'Error analyzing answer. Please check backend logs.', score: 0 };
    }
  }
}
