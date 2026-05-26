/**
 * Seed Script - Create Default Checklist Templates
 * 
 * Usage:
 *   node seed-checklist.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongodb:27017/logbook';

const ChecklistTemplateSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['opening', 'closing'],
    required: true
  },
  task: {
    type: String,
    required: true,
    trim: true
  },
  order: {
    type: Number,
    required: true,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const ChecklistTemplate = mongoose.model('ChecklistTemplate', ChecklistTemplateSchema);

const openingTasks = [
  'Unlock and open store',
  'Turn on lights and equipment',
  'Check cash register and ensure it\'s working',
  'Count and verify opening cash',
  'Count petty cash',
  'Count change fund',
  'Check cleanliness of store',
  'Check inventory levels',
  'Turn on POS system',
  'Review previous closing remarks'
];

const closingTasks = [
  'Count cash in register',
  'Count GCash transactions',
  'Count Grab transactions',
  'Verify petty cash balance',
  'Verify change fund balance',
  'Complete expense records',
  'Clean and organize store',
  'Turn off equipment',
  'Lock cash register',
  'Secure the premises'
];

async function seedChecklists() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing templates
    console.log('🗑️  Clearing existing checklist templates...');
    await ChecklistTemplate.deleteMany({});

    // Create opening templates
    console.log('📋 Creating opening checklist templates...');
    const openingTemplates = openingTasks.map((task, index) => ({
      type: 'opening',
      task,
      order: index,
      active: true
    }));

    await ChecklistTemplate.insertMany(openingTemplates);

    // Create closing templates
    console.log('📋 Creating closing checklist templates...');
    const closingTemplates = closingTasks.map((task, index) => ({
      type: 'closing',
      task,
      order: index,
      active: true
    }));

    await ChecklistTemplate.insertMany(closingTemplates);

    console.log('\n✅ SUCCESS! Checklist templates created:');
    console.log('─────────────────────────────────────────────');
    console.log(`   Opening tasks: ${openingTasks.length}`);
    console.log(`   Closing tasks: ${closingTasks.length}`);
    console.log('─────────────────────────────────────────────');
    console.log('\n🚀 Checklists are ready to use!');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the seed function
seedChecklists();

