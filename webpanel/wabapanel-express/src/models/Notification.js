const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    type: { type: String, trim: true, default: 'general' },
    title: { type: String, trim: true, required: true },
    body: { type: String, trim: true, default: '' },
    link: { type: String, trim: true, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true, collection: 'notifications' }
);

notificationSchema.index({ workspace: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
