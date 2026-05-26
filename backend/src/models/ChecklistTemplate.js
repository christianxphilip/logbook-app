import mongoose from 'mongoose';

const checklistTemplateSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['opening', 'closing'],
    required: true
  },
  category: {
    type: String,
    enum: ['bar', 'kitchen', 'shared'],
    required: true,
    default: 'shared'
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

// Index for efficient querying
checklistTemplateSchema.index({ type: 1, order: 1 });
checklistTemplateSchema.index({ type: 1, category: 1, order: 1 });
checklistTemplateSchema.index({ active: 1 });

const ChecklistTemplate = mongoose.model('ChecklistTemplate', checklistTemplateSchema);

export default ChecklistTemplate;


