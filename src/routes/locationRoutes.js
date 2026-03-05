const express = require('express');
const router = express.Router();

const {
  createLocation,
  getLocations,
  getLocationById,
  updateLocation,
  deleteLocation,
} = require('../controllers/locationController');

// CREATE location
router.post('/', createLocation);

// GET all locations
router.get('/', getLocations);

// GET location by id
router.get('/:id', getLocationById);

// UPDATE location
router.put('/:id', updateLocation);

// DELETE location
router.delete('/:id', deleteLocation);

module.exports = router;