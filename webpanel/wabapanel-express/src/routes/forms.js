const router = require('express').Router();
const { requireFeature } = require('../middleware/featureGate');
const { protect, workspaceAccess } = require('../middleware/auth');
const { getForms, createForm, getForm, getPublicForm, updateForm, deleteForm, submitForm, publishFlow, sendFlow } = require('../controllers/formController');

router.post('/:id/submit', submitForm); // Public route
router.get("/:id/public", getPublicForm);
router.use(protect, workspaceAccess);
/* Reads stay open so system lead-bucket forms (website form capture) remain
   visible even when the Lead Gen Forms feature is toggled off — getForms/getForm
   restrict to system forms in that case. Mutations stay gated. */
router.get('/', getForms);
router.get('/:id', getForm);
router.use(requireFeature('forms'));
router.post('/', createForm);
router.put('/:id', updateForm);
router.post('/:id/publish-flow', publishFlow);
router.post('/:id/send-flow', sendFlow);
router.delete('/:id', deleteForm);

module.exports = router;
