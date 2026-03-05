const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const {
  authenticate,
  adminOnly,
  allRoles
} = require('../middleware/auth');

/*
========================================
CATEGORY ROUTES
========================================
*/

/*
GET /api/categories
✔ Get all categories
✔ All roles
*/
router.get(
  '/',
  [authenticate, allRoles],
  categoryController.getAllCategories
);

/*
GET /api/categories/:id
✔ Get category details
✔ All roles
*/
router.get(
  '/:id',
  [authenticate, allRoles],
  categoryController.getCategoryDetails
);

/*
POST /api/categories
✔ Create category
✔ Admin only
*/
router.post(
  '/',
  [authenticate, adminOnly],
  categoryController.createCategory
);

/*
PUT /api/categories/:id
✔ Update category
✔ Admin only
*/
router.put(
  '/:id',
  [authenticate, adminOnly],
  categoryController.updateCategory
);

/*
DELETE /api/categories/:id
✔ Delete category
✔ Admin only
*/
router.delete(
  '/:id',
  [authenticate, adminOnly],
  categoryController.deleteCategory
);

module.exports = router;