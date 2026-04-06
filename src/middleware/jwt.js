const jwt = require("jsonwebtoken");
const appError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const User=require("../models/User");
exports.protect = catchAsync(async (req, res, next) => {
  let token;

  if(req.cookies&&req.cookies.jwt){
    token=req.cookies.jwt;
  }
  
  if (!token) {
    return next(
      new appError("You are not logged in. Please login first.", 401)
    );
  }
   const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new appError("The user belonging to this token no longer exists.", 401));
  }
  req.user = currentUser;
  next();
 
});


exports.restrictTo = (...roles) => {
  return (req, res, next) => {

    if (!roles.includes(req.user.role)) {
      return next(new appError("You do not have permission to perform this action", 403));
    }
    
    next();
  };
};
