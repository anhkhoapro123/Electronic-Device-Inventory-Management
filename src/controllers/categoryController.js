const categoryService = require('../services/categoryService');

/* =========================
   CREATE CATEGORY
========================= */
exports.createCategory = async (req, res) => {
  try {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Create category failed'
    });
  }
};

/* =========================
   UPDATE CATEGORY
========================= */
exports.updateCategory = async (req, res) => {
  try {
    const category = await categoryService.updateCategory(
      req.params.id,
      req.body
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Update category failed'
    });
  }
};

/* =========================
   DELETE CATEGORY
   (Hard delete – OK cho đồ án)
========================= */
exports.deleteCategory = async (req, res) => {
  try {
    const deleted = await categoryService.deleteCategory(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Delete category failed'
    });
  }
};

/* =========================
   GET CATEGORY DETAILS
========================= */
exports.getCategoryDetails = async (req, res) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    res.status(404).json({
      message: error.message || 'Category not found'
    });
  }
};

/* =========================
   GET ALL CATEGORIES
========================= */
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Get categories failed'
    });
  }
};