const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

dotenv.config({ path: path.join(__dirname, '../.env') });

const testConnection = async () => {
  console.log('\n🔍 Testing MongoDB Atlas Connection...\n');
  console.log(
    '📝 Connection String (hidden password):',
    process.env.MONGODB_URI?.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@')
  );

  try {
    await connectDB();
    console.log('✅ Successfully connected to MongoDB Atlas!\n');

    console.log('📊 Database Information:');
    console.log(`   - Host: ${mongoose.connection.host}`);
    console.log(`   - Database Name: ${mongoose.connection.name}`);
    console.log(`   - Connection State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`\n📁 Collections (${collections.length}):`);
    if (collections.length === 0) {
      console.log('   - No collections yet. They will be created automatically when you use the app.');
    } else {
      collections.forEach((col) => console.log(`   - ${col.name}`));
    }

    console.log('\n✍️ Testing write operation...');
    const testCollection = mongoose.connection.db.collection('connection_test');
    await testCollection.insertOne({
      test: true,
      timestamp: new Date(),
      message: 'Connection test successful'
    });
    console.log('✅ Successfully wrote to database!');

    await testCollection.findOne({ test: true });
    console.log('✅ Successfully read from database!');

    await testCollection.deleteMany({});
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All tests passed! Your MongoDB Atlas connection is working perfectly!\n');
  } catch (error) {
    console.error('\n❌ Connection Failed!\n');
    console.error('Error Message:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('👋 Connection closed\n');
  }
};

testConnection();
