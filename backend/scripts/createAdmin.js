const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const createAdminUser = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL || 'ashiskumarmohanty738@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Ashis@2004';
    const adminName = process.env.ADMIN_NAME || 'Ashis Kumar Mohanty';

    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('⚠️ Admin user already exists!');
      console.log('📧 Email:', adminExists.email);
      console.log('👤 Name:', adminExists.name);
      console.log('👑 Role:', adminExists.role);
      await mongoose.connection.close();
      process.exit(0);
    }

    // Pass plain password so UserSchema.pre('save') hashes it once
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      walletBalance: 0,
      totalEarned: 0,
      totalSpent: 0,
      totalReports: 0,
      totalCleaned: 0,
      completedJobs: 0,
      totalVerified: 0,
      totalRejected: 0,
      rating: 0,
      totalRatings: 0,
      joinDate: new Date(),
      isActive: true
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('👤 Name:', admin.name);
    console.log('📧 Email:', admin.email);
    console.log('👑 Role:', admin.role);
    console.log('🆔 User ID:', admin._id);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdminUser();
