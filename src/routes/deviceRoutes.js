const express = require('express');
const router = express.Router();

const deviceController = require('../controllers/deviceController');
const upload = require('../middleware/upload');

const {
  authenticate,
  adminOnly,
  adminOrManager,
  allRoles
} = require('../middleware/auth');

/*
====================================================
DEVICE ROUTES – FULL VERSION (WEEK 1 → WEEK 2)
====================================================
⚠️ LƯU Ý:
- Route cụ thể phải đặt trước '/:id'
- Tránh xung đột với param route
*/

/* =================================================
   BULK / EXTRA ROUTES (ĐẶT TRƯỚC /:id)
================================================= */

/*
GET /api/devices/export
✔ Export devices CSV
✔ Admin only
*/
router.get(
  '/export',
  authenticate,
  adminOnly,
  deviceController.exportCSV   // ⚠️ đảm bảo controller tên đúng
);

/*
POST /api/devices/import
✔ Import devices CSV
✔ Admin only
*/
router.post(
  '/import',
  authenticate,
  adminOnly,
  upload.single('file'),
  deviceController.importCSV   // ⚠️ đảm bảo controller tên đúng
);

/*
POST /api/devices/:id/image
✔ Upload device image
✔ Admin / Inventory Manager
*/
router.post(
  '/:id/image',
  authenticate,
  adminOrManager,
  upload.single('image'),
  deviceController.uploadDeviceImage
);

/* =================================================
   CORE CRUD ROUTES
================================================= */

/*
GET /api/devices
✔ Search
✔ Filter
✔ Pagination
✔ Role-based
*/
router.get(
  '/',
  authenticate,
  allRoles,
  deviceController.getDevices
);

/*
POST /api/devices
✔ Add device
✔ Admin / Manager
*/
router.post(
  '/',
  authenticate,
  adminOrManager,
  deviceController.addDevice
);

/*
GET /api/devices/:id
✔ Advanced device details (populate)
✔ All roles
*/
router.get(
  '/:id',
  authenticate,
  allRoles,
  deviceController.getDeviceDetails
);

/*
PUT /api/devices/:id
✔ Update device
✔ Admin / Manager
*/
router.put(
  '/:id',
  authenticate,
  adminOrManager,
  deviceController.updateDevice
);

/*
DELETE /api/devices/:id
✔ Soft delete
✔ Admin / Manager
*/
router.delete(
  '/:id',
  authenticate,
  adminOrManager,
  deviceController.deleteDevice
);

/*
PATCH /api/devices/:id/dispose
✔ Dispose device
✔ Admin / Manager
*/
router.patch(
  '/:id/dispose',
  authenticate,
  adminOrManager,
  deviceController.disposeDevice
);

module.exports = router;