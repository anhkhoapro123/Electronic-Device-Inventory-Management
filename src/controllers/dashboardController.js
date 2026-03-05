const Device = require('../models/Device');
const Assignment = require('../models/Assignment');

/* =========================
   DASHBOARD OVERVIEW
========================= */
exports.getOverview = async (req, res) => {
  try {
    const totalDevices = await Device.countDocuments({ isDeleted: false });

    const availableDevices = await Device.countDocuments({
      status: 'available',
      isDeleted: false
    });

    const assignedDevices = await Device.countDocuments({
      status: 'assigned',
      isDeleted: false
    });

    const disposedDevices = await Device.countDocuments({
      status: 'disposed',
      isDeleted: false
    });

    res.json({
      totalDevices,
      availableDevices,
      assignedDevices,
      disposedDevices
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   DEVICES BY CATEGORY
========================= */
exports.getDevicesByCategory = async (req, res) => {
  try {
    const data = await Device.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   DEVICES BY LOCATION
========================= */
exports.getDevicesByLocation = async (req, res) => {
  try {
    const data = await Device.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$location',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   ASSIGNMENTS PER MONTH
========================= */
exports.getMonthlyAssignments = async (req, res) => {
  try {
    const data = await Assignment.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};