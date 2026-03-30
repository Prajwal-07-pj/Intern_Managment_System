import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Default credentials
    const defaultUsers = [
      {
        name: 'Admin User',
        email: 'admin@internship.com',
        password: 'admin123', // Change this!
        role: 'admin',
      },
      {
        name: 'Mentor User',
        email: 'mentor@internship.com',
        password: 'mentor123', // Change this!
        role: 'mentor',
      },
    ];

    for (const userData of defaultUsers) {
      const existingUser = await User.findOne({ email: userData.email });

      if (existingUser) {
        console.log(`✓ ${userData.role} already exists: ${userData.email}`);
      } else {
        const newUser = new User(userData);
        await newUser.save();
        console.log(`✓ Created ${userData.role}: ${userData.email}`);
      }
    }

    console.log('\n=== DEFAULT CREDENTIALS ===');
    console.log('Admin: admin@internship.com / admin123');
    console.log('Mentor: mentor@internship.com / mentor123');
    console.log('⚠️  CHANGE THESE PASSWORDS IN PRODUCTION!\n');

    await mongoose.connection.close();
    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedUsers();
