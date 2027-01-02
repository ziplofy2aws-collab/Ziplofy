const express = require('express');
const router = express.Router();
const { protect, workspaceAccess } = require('../middleware/auth');
const {
  generate,
  refine,
  listSites,
  saveSite,
  deleteSite,
} = require('../controllers/aiMultipageController');

router.use(protect, workspaceAccess);

router.post('/generate', generate);
router.post('/refine', refine);
router.get('/sites', listSites);
router.post('/sites', saveSite);
router.delete('/sites/:id', deleteSite);

module.exports = router;
