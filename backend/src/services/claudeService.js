import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Generate worker profile from voice/text input
export const generateWorkerProfile = async (userInput, category) => {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `You are helping create a professional worker profile for a gig economy platform in Pakistan.

Category: ${category}
User's description: "${userInput}"

Generate a professional profile in JSON format with:
1. profileDescription (2-3 professional sentences in simple English/Urdu mix)
2. skills (array of 3-5 relevant skills)
3. suggestedHourlyRate (realistic rate in PKR based on category and experience mentioned)

Return ONLY valid JSON, no other text.`
      }]
    });

    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Failed to parse AI response');
  } catch (error) {
    console.error('Claude API Error:', error);
    throw new Error('AI profile generation failed');
  }
};

// Generate AI response for general queries
export const generateAIResponse = async (prompt) => {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Claude API Error:', error);
    throw new Error('AI response generation failed');
  }
};

export default {
  generateWorkerProfile,
  generateAIResponse
};