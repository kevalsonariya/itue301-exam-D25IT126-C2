const bcrypt = require('bcrypt');

// Temporary in-memory store for Part 3 testing (replaced by MongoDB/Mongoose in Part 4)
const users = [
  {
    _id: '6755a1b2c3d4e5f600000101',
    name: 'Dr. Aarav Mehta',
    email: 'doctor@medislot.com',
    password: bcrypt.hashSync('doctor123', 10),
    phone: '9876543210',
    role: 'doctor',
  },
];

const doctors = [
  {
    _id: '6755a1b2c3d4e5f600000001',
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: '6755a1b2c3d4e5f600000002',
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    _id: '6755a1b2c3d4e5f600000003',
    name: 'Dr. Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

const appointments = [];

module.exports = { users, doctors, appointments };
