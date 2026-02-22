import Worker from '../models/Worker.js';

// For now, simplified AI responses
// Full Claude API integration can be added later

// @desc    Generate worker profile from voice/text
// @route   POST /api/ai/generate-profile
export const generateProfile = async (req, res) => {
  try {
    const { userInput, category } = req.body;

    if (!userInput || !category) {
      return res.status(400).json({
        success: false,
        message: 'User input and category are required'
      });
    }

    // Simplified AI response (mock)
    // In production, call Claude API here
    const profile = {
      profileDescription: `Experienced ${category} with skills in ${userInput}. Professional and reliable worker ready to help with your projects.`,
      skills: userInput.split(' ').slice(0, 5),
      suggestedHourlyRate: category === 'Electrician' ? 800 : 
                          category === 'Plumber' ? 700 : 
                          category === 'Tutor' ? 600 : 500
    };

    res.status(200).json({
      success: true,
      message: 'Profile generated successfully',
      profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get AI pricing suggestion
// @route   POST /api/ai/suggest-price
export const getPriceSuggestion = async (req, res) => {
  try {
    const { category, description, city } = req.body;

    if (!category || !city) {
      return res.status(400).json({
        success: false,
        message: 'Category and city are required'
      });
    }

    // Get average rates from workers
    const workers = await Worker.findAll({
      where: { category, city }
    });

    const avgRate = workers.length > 0
      ? workers.reduce((sum, w) => sum + w.hourlyRate, 0) / workers.length
      : 500;

    const pricing = {
      minPrice: Math.round(avgRate * 0.8),
      maxPrice: Math.round(avgRate * 1.5),
      recommendedPrice: Math.round(avgRate),
      reasoning: `Based on ${workers.length} ${category}s in ${city}`
    };

    res.status(200).json({
      success: true,
      pricing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get AI skill improvement tips
// @route   GET /api/ai/skill-tips/:workerId
export const getSkillTips = async (req, res) => {
  try {
    const worker = await Worker.findByPk(req.params.workerId);

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    // Simplified tips (mock)
    // In production, call Claude API here
    const tips = {
      tips: [
        'Respond to job requests within 1 hour for better ratings',
        'Complete jobs on time to build trust',
        'Ask satisfied customers for reviews'
      ],
      skillsToLearn: ['Time management', 'Customer communication'],
      marketDemand: `${worker.category} demand is growing in ${worker.city}`
    };

    res.status(200).json({
      success: true,
      tips
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};