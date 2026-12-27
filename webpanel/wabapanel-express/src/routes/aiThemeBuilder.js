const router = require('express').Router();
const { protect, workspaceAccess } = require('../middleware/auth');
const { chat, generate, composePrompt, saveDraft, refine } = require('../controllers/aiThemeBuilderController');

// Self-authenticating (JWT in body) — fired by navigator.sendBeacon on tab close.
router.post('/draft', saveDraft);

router.use(protect, workspaceAccess);

router.post('/chat', chat);
router.post('/generate', generate);
router.post('/refine', refine);
router.post('/prompt', composePrompt);

module.exports = router;
