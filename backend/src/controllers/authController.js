import { getSignedJwtToken } from '../middleware/auth.js';

// @desc    Register Worker (DEMO)
// @route   POST /api/auth/worker/register
export const registerWorker = async (req, res) => {
  try {
    const { name, email, phone, category, hourlyRate, experience, location } = req.body;
    
    const workerId = 'worker-' + Date.now();
    
    // Generate token with user data
    const token = getSignedJwtToken(workerId, {
      name: name,
      email: email,
      category: category,
      city: location?.city || 'Karachi'
    });

    res.status(201).json({
      success: true,
      message: 'Worker registered successfully',
      token,
      worker: {
        id: workerId,
        name: name,
        email: email,
        phone: phone,
        category: category,
        hourlyRate: hourlyRate || 500,
        experience: experience || 0,
        averageRating: 4.5,
        totalJobs: 0,
        totalReviews: 0,
        isAvailable: true,
        skills: [],
        location: {
          city: location?.city || 'Karachi',
          address: location?.address || 'Demo Address'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Register Customer (DEMO)
// @route   POST /api/auth/customer/register
export const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, location } = req.body;
    
    const customerId = 'customer-' + Date.now();
    
    // Generate token with user data
    const token = getSignedJwtToken(customerId, {
      name: name,
      email: email,
      city: location?.city || 'Karachi'
    });

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      token,
      customer: {
        id: customerId,
        name: name,
        email: email,
        phone: phone,
        totalJobsPosted: 0,
        location: {
          city: location?.city || 'Karachi'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Login Worker (DEMO)
// @route   POST /api/auth/worker/login
export const loginWorker = async (req, res) => {
  try {
    const { email } = req.body;
    
    const workerId = 'worker-demo-123';
    
    // Generate token with demo data
    const token = getSignedJwtToken(workerId, {
      name: 'Waqar Ali',
      email: email,
      category: 'Electrician',
      city: 'Karachi'
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      worker: {
        id: workerId,
        name: 'Waqar Ali',
        email: email,
        category: 'Electrician',
        hourlyRate: 800,
        averageRating: 4.8,
        totalJobs: 25,
        totalReviews: 20,
        isAvailable: true,
        experience: 5,
        skills: ['Wiring', 'Circuit Repair', 'Installation'],
        location: {
          city: 'Karachi',
          address: 'DHA Phase 2'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Login Customer (DEMO)
// @route   POST /api/auth/customer/login
export const loginCustomer = async (req, res) => {
  try {
    const { email } = req.body;
    
    const customerId = 'customer-demo-123';
    
    // Generate token with demo data
    const token = getSignedJwtToken(customerId, {
      name: 'Waqar Ali',
      email: email,
      city: 'Karachi'
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      customer: {
        id: customerId,
        name: 'Waqar Ali',
        email: email,
        totalJobsPosted: 5,
        location: {
          city: 'Karachi',
          address: 'Gulshan-e-Iqbal'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get current user (DEMO)
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id || 'demo-user-123';
    const isWorker = userId.includes('worker');

    // Get name from user object (set during registration)
    const userName = req.user?.name || (isWorker ? 'Worker' : 'Customer');
    const userCategory = req.user?.category || 'Electrician';
    const userCity = req.user?.city || 'Karachi';
    const userEmail = req.user?.email || 'demo@example.com';

    if (isWorker) {
      res.status(200).json({
        success: true,
        user: {
          _id: userId,
          id: userId,
          name: userName,
          email: userEmail,
          category: userCategory,
          hourlyRate: 800,
          averageRating: 4.8,
          totalJobs: 25,
          totalReviews: 20,
          isAvailable: true,
          experience: 5,
          skills: ['Wiring', 'Circuit Repair', 'Installation'],
          location: {
            city: userCity,
            address: 'Demo Address'
          }
        },
        userType: 'worker'
      });
    } else {
      res.status(200).json({
        success: true,
        user: {
          _id: userId,
          id: userId,
          name: userName,
          email: userEmail,
          totalJobsPosted: 5,
          location: {
            city: userCity,
            address: 'Demo Address'
          }
        },
        userType: 'customer'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};