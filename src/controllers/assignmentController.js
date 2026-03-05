const Assignment = require('../models/Assignment');
const Device = require('../models/Device');

/* =========================
   CREATE ASSIGNMENT
========================= */
exports.createAssignment = async (req, res) => {
  try {
    const { deviceId, assignedTo, note } = req.body;

    const device = await Device.findById(deviceId);
    if (!device || device.status !== 'available') {
      return res.status(400).json({ message: 'Device not available' });
    }

    const assignment = await Assignment.create({
      device: deviceId,
      assignedTo,
      assignedBy: req.user._id,
      note
    });

    device.status = 'assigned';
    device.assignedTo = assignedTo;
    await device.save();

    res.status(201).json(assignment);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   RETURN DEVICE
========================= */
exports.returnDevice = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment || assignment.status !== 'active') {
      return res.status(400).json({ message: 'Invalid assignment' });
    }

    assignment.status = 'returned';
    assignment.returnDate = new Date();
    await assignment.save();

    const device = await Device.findById(assignment.device);
    device.status = 'available';
    device.assignedTo = null;
    await device.save();

    res.json({ message: 'Device returned successfully' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   APPROVE ASSIGNMENT
========================= */
exports.approveAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    assignment.status = 'active';
    await assignment.save();

    res.json({ message: 'Assignment approved' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET ALL ASSIGNMENTS
========================= */
exports.getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('device')
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(assignments);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};