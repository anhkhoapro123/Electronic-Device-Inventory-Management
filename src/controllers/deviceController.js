const Device = require('../models/Device');
const Assignment = require('../models/Assignment');
const bwipjs = require('bwip-js');
const fs = require('fs');
const csv = require('csv-parser');
const { Parser } = require('json2csv');

/* =========================
   HELPER: Generate Barcode
========================= */
const generateBarcode = async (text) => {
  const png = await bwipjs.toBuffer({
    bcid: 'code128',
    text,
    scale: 3,
    height: 10,
    includetext: true,
    textxalign: 'center'
  });
  return png.toString('base64');
};

/* =========================
   ADD DEVICE
========================= */
exports.addDevice = async (req, res) => {
  try {
    const data = req.body;

    if (await Device.findOne({ serialNumber: data.serialNumber })) {
      return res.status(400).json({ message: 'Serial number must be unique' });
    }

    if (data.purchaseDate && new Date(data.purchaseDate) > new Date()) {
      return res.status(400).json({ message: 'Purchase date cannot be in the future' });
    }

    if (data.assetTag) {
      data.barcode = await generateBarcode(data.assetTag);
    }

    const device = await Device.create(data);
    res.status(201).json(device);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/* =========================
   UPDATE DEVICE
========================= */
exports.updateDevice = async (req, res) => {
  try {
    const deviceId = req.params.id;
    const updates = req.body;

    if (updates.serialNumber) {
      const existed = await Device.findOne({ serialNumber: updates.serialNumber });
      if (existed && existed._id.toString() !== deviceId) {
        return res.status(400).json({ message: 'Serial number must be unique' });
      }
    }

    const device = await Device.findByIdAndUpdate(
      deviceId,
      updates,
      { new: true, runValidators: true }
    );

    if (!device) return res.status(404).json({ message: 'Device not found' });

    res.json(device);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/* =========================
   SOFT DELETE DEVICE
========================= */
exports.deleteDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!device) return res.status(404).json({ message: 'Device not found' });

    res.json({ message: 'Device soft deleted successfully' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   DEVICE DETAILS (POPULATE)
========================= */
exports.getDeviceDetails = async (req, res) => {
  try {
    const device = await Device.findOne({
      _id: req.params.id,
      isDeleted: false
    })
      .populate('category', 'name')
      .populate('location', 'name')
      .populate('assignedTo', 'name email');

    if (!device) return res.status(404).json({ message: 'Device not found' });

    res.json(device);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   SEARCH + FILTER + PAGINATION
========================= */
exports.getDevices = async (req, res) => {
  try {
    const {
      keyword,
      status,
      categoryId,
      locationId,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { isDeleted: false };

    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { serialNumber: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (status) filter.status = status;
    if (categoryId) filter.category = categoryId;
    if (locationId) filter.location = locationId;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      Device.find(filter)
        .populate('category', 'name')
        .populate('location', 'name')
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      Device.countDocuments(filter)
    ]);

    res.json({
      data,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit)
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   DISPOSE DEVICE
========================= */
exports.disposeDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { status: 'disposed' },
      { new: true }
    );

    if (!device) return res.status(404).json({ message: 'Device not found' });

    res.json({ message: 'Device disposed successfully', device });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   UPLOAD DEVICE IMAGE
========================= */
exports.uploadDeviceImage = async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });

    device.image = `/uploads/${req.file.filename}`;
    await device.save();

    res.json({ message: 'Upload image success', image: device.image });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   EXPORT CSV
========================= */
exports.exportCSV = async (req, res) => {
  try {
    const devices = await Device.find({ isDeleted: false })
      .populate('category', 'name')
      .populate('location', 'name');

    const data = devices.map(d => ({
      name: d.name,
      serialNumber: d.serialNumber,
      category: d.category?.name,
      location: d.location?.name,
      status: d.status
    }));

    const parser = new Parser();
    const csvData = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('devices.csv');
    res.send(csvData);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   IMPORT CSV
========================= */
exports.importCSV = async (req, res) => {
  try {
    const devices = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => devices.push(row))
      .on('end', async () => {
        await Device.insertMany(devices);
        res.json({ message: 'Import success', count: devices.length });
      });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};