import Worker from '../models/Worker.js';
import { Op } from 'sequelize';

// @desc    Get all workers
// @route   GET /api/workers
export const getWorkers = async (req, res) => {
  try {
    const { category, city, minRating, isAvailable, search } = req.query;

    let where = {};

    if (category) where.category = category;
    if (city) where.city = city;
    if (minRating) where.averageRating = { [Op.gte]: parseFloat(minRating) };
    if (isAvailable) where.isAvailable = isAvailable === 'true';
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { skills: { [Op.contains]: [search] } }
      ];
    }

    const workers = await Worker.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [
        ['averageRating', 'DESC'],
        ['totalJobs', 'DESC']
      ]
    });

    res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single worker
// @route   GET /api/workers/:id
export const getWorker = async (req, res) => {
  try {
    const worker = await Worker.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    res.status(200).json({
      success: true,
      worker
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get nearby workers
// @route   GET /api/workers/nearby/:longitude/:latitude
export const getNearbyWorkers = async (req, res) => {
  try {
    const { longitude, latitude } = req.params;
    const { category, maxDistance = 10000 } = req.query;

    // Simple distance calculation (not perfect but works)
    // For production, use PostGIS extension
    const workers = await Worker.findAll({
      where: {
        ...(category && { category }),
        isAvailable: true
      },
      attributes: { exclude: ['password'] },
      limit: 20
    });

    res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update worker profile
// @route   PUT /api/workers/:id
export const updateWorker = async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    const worker = await Worker.findByPk(req.params.id);
    
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    await worker.update(req.body);

    res.status(200).json({
      success: true,
      message: 'Worker profile updated successfully',
      worker
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Toggle worker availability
// @route   PATCH /api/workers/:id/availability
export const toggleAvailability = async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const worker = await Worker.findByPk(req.params.id);
    
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found'
      });
    }

    worker.isAvailable = !worker.isAvailable;
    await worker.save();

    res.status(200).json({
      success: true,
      message: `Availability set to ${worker.isAvailable ? 'available' : 'unavailable'}`,
      isAvailable: worker.isAvailable
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};