require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await connectDB();

    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany(SEED_DOCTORS);
      console.log('Seeded 3 doctors (1 unavailable).');
    } else {
      console.log(`Doctors collection already has ${doctorCount} records.`);
    }

    const existingDoctorUser = await User.findOne({
      email: 'doctor@medislot.com',
    });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Created doctor login user: doctor@medislot.com / doctor123');
    } else {
      console.log('Doctor login user already exists.');
    }

    const existingAdminUser = await User.findOne({
      email: 'admin@medislot.com',
    });
    if (!existingAdminUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Clinic Admin',
        email: 'admin@medislot.com',
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin',
      });
      console.log('Created admin login user: admin@medislot.com / admin123');
    } else {
      console.log('Admin login user already exists.');
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
