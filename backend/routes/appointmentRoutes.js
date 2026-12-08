const express = require('express');
const mongoose = require('mongoose');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const { doctors, appointments } = require('../data/store');

const router = express.Router();

const STATUS_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

// POST /api/v1/appointments (Patient)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  (req, res) => {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
    const doctor = doctors.find((d) => d._id === doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Doctor does not exist or is currently unavailable.',
      });
    }

    const parsed = new Date(date);
    const normalizedDate = new Date(
      Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
    ).toISOString();

    const clash = appointments.find(
      (a) =>
        a.doctorId._id === doctorId &&
        a.date === normalizedDate &&
        a.timeSlot === timeSlot &&
        a.status !== 'cancelled'
    );

    if (clash) {
      return res.status(409).json({
        success: false,
        message: 'Selected doctor and time slot are already booked.',
      });
    }

    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = {
      _id: new mongoose.Types.ObjectId().toString(),
      appointmentNo: `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`,
      patientId: req.user.id,
      doctorId: {
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
      },
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
      createdAt: new Date().toISOString(),
    };

    appointments.push(appointment);
    return res.status(201).json({
      success: true,
      appointment,
    });
  }
);

// GET /api/v1/appointments/my (Patient)
router.get('/my', authGuard, authorize('patient'), (req, res) => {
  const myAppointments = appointments
    .filter((a) => a.patientId === req.user.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return res.status(200).json({
    success: true,
    appointments: myAppointments,
  });
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = appointments.find((a) => a._id === id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (appointment.patientId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: you can only cancel your own appointment.',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled.',
    });
  }

  appointment.status = 'cancelled';
  return res.status(200).json({
    success: true,
    appointment,
  });
});

// PATCH /api/v1/appointments/:id/status (Doctor)
router.patch('/:id/status', authGuard, authorize('doctor'), (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = appointments.find((a) => a._id === id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  const expectedNext = STATUS_TRANSITIONS[appointment.status];
  const requestedStatus = req.body.status;

  if (!expectedNext || (requestedStatus && requestedStatus !== expectedNext)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition from '${appointment.status}'.`,
    });
  }

  appointment.status = expectedNext;
  return res.status(200).json({
    success: true,
    appointment,
  });
});

module.exports = router;
