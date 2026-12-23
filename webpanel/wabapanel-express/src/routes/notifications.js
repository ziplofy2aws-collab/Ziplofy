const router = require('express').Router();
const mongoose = require('mongoose');
const { protect, workspaceAccess } = require('../middleware/auth');
const Notification = require('../models/Notification');

router.use(protect, workspaceAccess);

// GET /api/notifications — latest items + unread count for the current user
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const userId = req.user._id;
    const ws = req.workspace._id;
    const [items, unreadCount] = await Promise.all([
      Notification.find({ workspace: ws }).sort({ createdAt: -1 }).limit(limit).lean(),
      Notification.countDocuments({ workspace: ws, readBy: { $ne: userId } }),
    ]);
    const mapped = items.map(n => ({
      _id: n._id,
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      createdAt: n.createdAt,
      read: (n.readBy || []).some(id => String(id) === String(userId)),
    }));
    res.json({ success: true, data: { items: mapped, unreadCount } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// POST /api/notifications/:id/read — mark one notification seen by this user
router.post('/:id/read', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification id' });
    }
    await Notification.updateOne(
      { _id: req.params.id, workspace: req.workspace._id },
      { $addToSet: { readBy: req.user._id } }
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// POST /api/notifications/read-all — mark every workspace notification seen
router.post('/read-all', async (req, res) => {
  try {
    await Notification.updateMany(
      { workspace: req.workspace._id, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
