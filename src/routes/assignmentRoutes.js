const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');

const {
  authenticate,
  adminOnly,
  adminOrManager,
  allRoles
} = require('../middleware/auth');

/*
====================================
ASSIGNMENT ROUTES
====================================
*/

// Tất cả route đều phải đăng nhập
router.use(authenticate);

/*
POST /api/assignments
✔ Create assignment
✔ Admin / Manager
*/
router.post(
  '/',
  adminOrManager,
  assignmentController.createAssignment
);

/*
PATCH /api/assignments/approve/:id
✔ Approve assignment
✔ Admin only
*/
router.patch(
  '/approve/:id',
  adminOnly,
  assignmentController.approveAssignment
);

/*
PATCH /api/assignments/return/:id
✔ Return device
✔ Admin / Manager
*/
router.patch(
  '/return/:id',
  adminOrManager,
  assignmentController.returnDevice
);

/*
GET /api/assignments
✔ Get all assignments
✔ All roles
*/
router.get(
  '/',
  allRoles,
  assignmentController.getAssignments
);

module.exports = router;