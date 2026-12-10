const mongoose = require('mongoose');

const webpanelStoreContactSubmissionSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'WebpanelStore', required: true, index: true },
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'read', 'archived', 'spam'],
      default: 'pending',
    },
    emailSent: { type: Boolean, default: false },
    source: { type: String, trim: true, default: 'theme-form' },
    section: { type: String, trim: true, default: '' },
    page: { type: String, trim: true, default: '' },
    extra: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: 'webpanel_store_contact_submissions' }
);

webpanelStoreContactSubmissionSchema.index({ store: 1, createdAt: -1 });

module.exports = mongoose.model(
  'WebpanelStoreContactSubmission',
  webpanelStoreContactSubmissionSchema
);
