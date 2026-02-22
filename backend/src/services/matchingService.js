import Worker from '../models/Worker.js';
import { generateAIResponse } from './claudeService.js';

// AI-powered worker matching
export const matchWorkersToJob = async (job) => {
  try {
    // Find workers in same category and nearby location
    const workers = await Worker.find({
      category: job.category,
      isAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: job.location.coordinates
          },
          $maxDistance: 10000 // 10km radius
        }
      }
    }).limit(10);

    if (workers.length === 0) {
      return [];
    }

    // Use AI to analyze and score matches
    const prompt = `You are a job matching AI. Score these workers (0-100) for this job.

Job: ${job.title}
Description: ${job.description}
Budget: PKR ${job.budget.min} - ${job.budget.max}

Workers:
${workers.map((w, i) => `${i + 1}. ${w.name} - ${w.category}, ${w.experience} years exp, Rate: PKR ${w.hourlyRate}/hr, Rating: ${w.averageRating}/5, Skills: ${w.skills.join(', ')}`).join('\n')}

Return JSON array with worker indices and match scores:
[{"index": 0, "score": 95}, {"index": 1, "score": 88}, ...]

Return ONLY valid JSON.`;

    const aiResponse = await generateAIResponse(prompt);
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
    
    if (!jsonMatch) {
      // Fallback: simple scoring based on rating
      return workers.slice(0, 3).map(worker => ({
        worker: worker._id,
        matchScore: Math.min(100, worker.averageRating * 20)
      }));
    }

    const scores = JSON.parse(jsonMatch[0]);
    
    // Map scores to workers
    const matchedWorkers = scores
      .filter(s => s.index < workers.length)
      .map(s => ({
        worker: workers[s.index]._id,
        matchScore: s.score
      }))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    return matchedWorkers;
  } catch (error) {
    console.error('Matching Error:', error);
    
    // Fallback matching
    const workers = await Worker.find({
      category: job.category,
      isAvailable: true
    })
      .sort({ averageRating: -1 })
      .limit(3);

    return workers.map(worker => ({
      worker: worker._id,
      matchScore: Math.min(100, worker.averageRating * 20)
    }));
  }
};