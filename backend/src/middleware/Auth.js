import jwt from 'jsonwebtoken';

// Protect routes - DEMO MODE
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Demo user data based on token (includes name, email, category from registration)
    const isWorker = decoded.id.includes('worker');
    
    req.user = {
      id: decoded.id,
      _id: decoded.id,
      name: decoded.name || (isWorker ? 'Worker' : 'Customer'),
      email: decoded.email || 'demo@example.com',
      category: decoded.category || 'Electrician',
      city: decoded.city || 'Karachi'
    };
    req.userType = isWorker ? 'worker' : 'customer';
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Authorize specific user types
export const authorize = (...userTypes) => {
  return (req, res, next) => {
    if (!userTypes.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `User type '${req.userType}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Generate JWT Token with user data
export const getSignedJwtToken = (id, userData = {}) => {
  return jwt.sign(
    { 
      id,
      ...userData  // Include user data in token
    }, 
    process.env.JWT_SECRET, 
    {
      expiresIn: process.env.JWT_EXPIRE
    }
  );
};