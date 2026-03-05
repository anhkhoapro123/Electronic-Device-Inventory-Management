import Location from "../models/Location.js";

/**
 * @desc    Create new location
 * @route   POST /api/locations
 * @access  Admin
 */
export const createLocation = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Location name is required" });
    }

    const existed = await Location.findOne({ name });
    if (existed) {
      return res.status(409).json({ message: "Location already exists" });
    }

    const location = await Location.create({
      name,
      description,
    });

    res.status(201).json(location);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all locations (search + pagination)
 * @route   GET /api/locations
 * @access  Public
 */
export const getLocations = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.query;

    const query = {
      name: { $regex: search, $options: "i" },
    };

    const locations = await Location.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Location.countDocuments(query);

    res.json({
      data: locations,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get location by ID
 * @route   GET /api/locations/:id
 * @access  Public
 */
export const getLocationById = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    res.json(location);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update location
 * @route   PUT /api/locations/:id
 * @access  Admin
 */
export const updateLocation = async (req, res) => {
  try {
    const { name, description } = req.body;

    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    location.name = name || location.name;
    location.description = description || location.description;

    const updated = await location.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete location
 * @route   DELETE /api/locations/:id
 * @access  Admin
 */
export const deleteLocation = async (req, res) => {
  try {
    const location = await Location.findById(req.params.id);

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    await location.deleteOne();
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};