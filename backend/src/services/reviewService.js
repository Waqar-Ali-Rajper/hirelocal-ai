import { generateAIResponse } from './claudeService.js';

// Detect fake reviews using AI
export const detectFakeReview = async (reviewText, rating) => {
  try {
    const prompt = `You are a review authenticity detector.

Review: "${reviewText}"
Rating: ${rating}/5

Analyze if this review seems fake, spam, or manipulated.

Return JSON:
{
  "isFake": <boolean>,
  "confidence": <0-100>,
  "sentimentScore": <-1 to 1>,
  "reasoning": "<brief explanation>"
}

Red flags: generic text, all caps, excessive emojis, irrelevant content, obvious spam.
Return ONLY valid JSON.`;

    const aiResponse = await generateAIResponse(prompt);
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return {
        isFakeDetected: analysis.isFake,
        aiSentimentScore: analysis.sentimentScore,
        aiAnalysis: analysis.reasoning
      };
    }

    // Fallback: simple check
    return {
      isFakeDetected: false,
      aiSentimentScore: rating > 3 ? 0.5 : -0.5,
      aiAnalysis: 'Standard review analysis'
    };
  } catch (error) {
    console.error('Review Analysis Error:', error);
    return {
      isFakeDetected: false,
      aiSentimentScore: 0,
      aiAnalysis: 'Analysis unavailable'
    };
  }
};

// Generate skill improvement tips for workers
export const generateSkillTips = async (worker) => {
  try {
    const prompt = `You are a career advisor for ${worker.category} workers in Pakistan.

Worker Profile:
- Category: ${worker.category}
- Experience: ${worker.experience} years
- Current Skills: ${worker.skills.join(', ')}
- Rating: ${worker.averageRating}/5
- Jobs Completed: ${worker.totalJobs}

Provide 3-5 actionable tips to increase earnings and improve skills.
Keep it practical and relevant to Pakistan's market.

Return JSON:
{
  "tips": ["tip 1", "tip 2", "tip 3"],
  "skillsToLearn": ["skill 1", "skill 2"],
  "marketDemand": "<brief market insight>"
}

Return ONLY valid JSON.`;

    const aiResponse = await generateAIResponse(prompt);
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // Fallback
    return {
      tips: [
        'Improve your response time to customers',
        'Ask for reviews after completing jobs',
        'Keep learning new skills in your field'
      ],
      skillsToLearn: ['Time management', 'Customer service'],
      marketDemand: 'Demand is growing in urban areas'
    };
  } catch (error) {
    console.error('Skill Tips Error:', error);
    return {
      tips: ['Focus on quality work', 'Build good reputation'],
      skillsToLearn: [],
      marketDemand: 'Market data unavailable'
    };
  }
};