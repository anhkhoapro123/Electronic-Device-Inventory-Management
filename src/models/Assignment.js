const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  device: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedDate: {
    type: Date,
    default: Date.now
  },
  returnDate: Date,
  status: {
    type: String,
    enum: ['pending', 'active', 'returned', 'cancelled'],
    default: 'pending'
  },
  note: String
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);