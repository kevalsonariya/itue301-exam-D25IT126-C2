const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');

const router = express.Router();
const DOCTORS_CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors (Public - cached with 60s TTL)
router.get('/', async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/doctors/:id (Doctor only - toggle isAvailable & invalidate cache)
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/doctors (Admin only - add doctor & invalidate cache)
router.post('/', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const { name, specialization, consultationFee, isAvailable } = req.body;
    const doctor = await Doctor.create({
      name,
      specialization,
      consultationFee,
      isAvailable,
    });
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(201).json({
      success: true,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/v1/doctors/:id (Admin only - remove doctor & invalidate cache)
router.delete('/:id', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: 'Doctor removed.',
      doctor,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
