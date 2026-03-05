const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

const {
  authenticate,
  adminOnly
} = require('../middleware/auth');

/*
====================================
DASHBOARD ROUTES
====================================
✔ Chỉ Admin được xem dashboard
*/

// Require login + admin role
router.use(authenticate, adminOnly);

/*
GET /api/dashboard/overview
*/
router.get('/overview', dashboardController.getOverview);

/*
GET /api/dashboard/by-category
*/
router.get('/by-category', dashboardController.getDevicesByCategory);

/*
GET /api/dashboard/by-location
*/
router.get('/by-location', dashboardController.getDevicesByLocation);

/*
GET /api/dashboard/monthly-assignments
*/
router.get('/monthly-assignments', dashboardController.getMonthlyAssignments);

module.exports = router;