const mongoose = require('mongoose');

const aiMultipageSiteSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      default: 'Online store',
      trim: true,
      maxlength: 80,
    },
    engagement: {
      type: [String],
      default: ['Buy products'],
    },
    description: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    siteData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

aiMultipageSiteSchema.index({ workspace: 1, updatedAt: -1 });

module.exports =
  mongoose.models.AiMultipageSite ||
  mongoose.model('AiMultipageSite', aiMultipageSiteSchema);
