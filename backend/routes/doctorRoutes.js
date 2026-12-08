const express = require('express');
const mongoose = require('mongoose');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { doctors } = require('../data/store');

const router = express.Router();

// GET /api/v1/doctors (Public)
router.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    doctors,
  });
});

// PATCH /api/v1/doctors/:id (Doctor only - toggle isAvailable)
router.patch('/:id', authGuard, authorize('doctor'), (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctor ID.',
    });
  }

  const doctor = doctors.find((d) => d._id === id);
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  doctor.isAvailable = !doctor.isAvailable;
  return res.status(200).json({
    success: true,
    doctor,
  });
});

module.exports = router;
