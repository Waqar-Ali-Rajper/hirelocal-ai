import Job from '../models/Job.js';
import Worker from '../models/Worker.js';
import Customer from '../models/Customer.js';
import Review from '../models/Review.js';
import { Op } from 'sequelize';

// For AI features (simplified for now)
// import { matchWorkersToJob } from '../services/matchingService.js';
// import { detectFakeReview } from '../services/reviewService.js';

// @desc    Create a new job
// @route   POST /api/jobs
export const createJob = async (req, res) => {
  try {
    const { title, description, category, location, budget, preferredDate } = req.body;

    // Create job
    const job = await Job.create({
      title,
      description,
      category,
      customerId: req.user.id,
      latitude: location.coordinates[1],
      longitude: location.coordinates[0],
      address: location.address,
      city: location.city,
      budgetMin: budget.min,
      budgetMax: budget.max,
      aiSuggested: budget.aiSuggested || 0,
      preferredDate
    });

    // AI Matching can be added later
    // const matchedWorkers = await matchWorkersToJob(job);
    // job.aiMatchedWorkers = matchedWorkers;
    // await job.save();

    // Update customer's job count
    await Customer.increment('totalJobsPosted', {
      where: { id: req.user.id }
    });

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all jobs
// @route   GET /api/jobs
export const getJobs = async (req, res) => {
  try {
    const { category, city, status } = req.query;

    let where = {};
    if (category) where.category = category;
    if (city) where.city = city;
    if (status) where.status = status;

    const jobs = await Job.findAll({
      where,
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'phone']
        },
        {
          model: Worker,
          as: 'assignedWorker',
          attributes: ['id', 'name', 'phone', 'averageRating']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
export const getJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [
        {
          model: Customer,
          as: 'customer',
          attributes: ['id', 'name', 'phone', 'email']
        },
        {
          model: Worker,
          as: 'assignedWorker',
          attributes: ['id', 'name', 'phone', 'email', 'averageRating']
        }
      ]
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign worker to job
// @route   PATCH /api/jobs/:id/assign
export const assignWorker = async (req, res) => {
  try {
    const { workerId } = req.body;
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the customer who posted the job
    if (job.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    job.assignedWorkerId = workerId;
    job.status = 'assigned';
    await job.save();

    // Update worker's job count
    await Worker.increment('totalJobs', {
      where: { id: workerId }
    });

    res.status(200).json({
      success: true,
      message: 'Worker assigned successfully',
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update job status
// @route   PATCH /api/jobs/:id/status
export const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    job.status = status;
    if (status === 'completed') {
      job.completedAt = new Date();
    }
    await job.save();

    res.status(200).json({
      success: true,
      message: 'Job status updated',
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add review to job
// @route   POST /api/jobs/:id/review
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (!job.assignedWorkerId) {
      return res.status(400).json({
        success: false,
        message: 'No worker assigned to this job'
      });
    }

    // AI fake review detection can be added later
    // const aiAnalysis = await detectFakeReview(comment, rating);

    const review = await Review.create({
      jobId: job.id,
      workerId: job.assignedWorkerId,
      customerId: req.user.id,
      rating,
      comment,
      isFakeDetected: false,
      aiSentimentScore: 0,
      aiAnalysis: 'Review analysis pending'
    });

    // Update worker's average rating
    const reviews = await Review.findAll({
      where: {
        workerId: job.assignedWorkerId,
        isFakeDetected: false
      }
    });

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await Worker.update(
      {
        averageRating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length
      },
      { where: { id: job.assignedWorkerId } }
    );

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      review
    });
  } catch (error) {
    console.error('Add Review Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};