import { generateAIResponse } from './claudeService.js';
import Worker from '../models/Worker.js';

// AI-powered fair pricing suggestion
export const suggestFairPrice = async (jobDetails) => {
  try {
    const { category, description, city } = jobDetails;

    // Get average rates from similar workers
    const workers = await Worker.find({ category, 'location.city': city });
    const avgRate = workers.length > 0
      ? workers.reduce((sum, w) => sum + w.hourlyRate, 0) / workers.length
      : 500;

    const prompt = `You are a pricing expert for gig economy in Pakistan.

Job Category: ${category}
City: ${city}
Description: ${description}
Current market average: PKR ${avgRate}/hour

Suggest fair pricing in JSON format:
{
  "minPrice": <number>,
  "maxPrice": <number>,
  "recommendedPrice": <number>,
  "reasoning": "<brief explanation>"
}

Consider: skill level, location, market rates. Return ONLY valid JSON.`;

    const aiResponse = await generateAIResponse(prompt);
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // Fallback pricing
    return {
      minPrice: Math.round(avgRate * 0.8),
      maxPrice: Math.round(avgRate * 1.5),
      recommendedPrice: Math.round(avgRate),
      reasoning: 'Based on market average rates'
    };
  } catch (error) {
    console.error('Pricing Error:', error);
    
    // Simple fallback
    return {
      minPrice: 400,
      maxPrice: 800,
      recommendedPrice: 600,
      reasoning: 'Standard market rate'
    };
  }
};