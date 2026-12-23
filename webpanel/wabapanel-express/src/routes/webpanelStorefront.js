const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  getStorefrontInformaticThemeRuntime,
} = require('../controllers/webpanelStorefrontInformaticController');
const {
  listStorefrontBlogs,
  listStorefrontBlogPosts,
  getStorefrontBlogPostBySlug,
} = require('../controllers/webpanelStorefrontBlogController');
const {
  listStorefrontPages,
  getStorefrontPageByHandle,
} = require('../controllers/webpanelStorefrontPageController');
const {
  listStorefrontMenus,
  getStorefrontMenuByHandle,
  getStorefrontMenuById,
} = require('../controllers/webpanelStorefrontMenuController');
const {
  getStorefrontPolicies,
  getStorefrontPolicyByType,
} = require('../controllers/webpanelStorefrontPolicyController');
const {
  createStorefrontContactSubmission,
} = require('../controllers/webpanelStorefrontContactController');
const {
  createAiFormSubmission,
} = require('../controllers/webpanelStorefrontAiFormController');
const {
  getStorefrontLeadGenForm,
  submitStorefrontLeadGenForm,
} = require('../controllers/webpanelStorefrontLeadGenFormController');
const { getStorefrontClinic } = require('../controllers/webpanelStorefrontClinicController');
const {
  getStorefrontThemeSite,
  getStorefrontThemeSiteFile,
  getStorefrontThemeEditorPreview,
  getStorefrontThemeEditorPreviewFile,
} = require('../controllers/webpanelStorefrontThemeSiteController');
const {
  listStorefrontTravelPackages,
  getStorefrontTravelPackage,
  createStorefrontTravelPackageEnquiry,
  travellerStorefrontAuth,
  listTravellerTrips,
} = require('../controllers/webpanelStorefrontTravelController');

const router = express.Router();

/* Anti-spam throttle for public form-capture endpoints. */
const aiFormLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions — please try again later' },
});

/** Public — no auth; used by webpanel-store-renderer */
router.get('/:storeId/informatic-theme-runtime', getStorefrontInformaticThemeRuntime);
router.get('/:storeId/theme-site/:themeId', getStorefrontThemeSite);
router.get('/:storeId/theme-site/:themeId/*path', getStorefrontThemeSiteFile);
router.get('/:storeId/theme-site', getStorefrontThemeSite);
router.get('/:storeId/theme-site/*path', getStorefrontThemeSiteFile);
router.get('/:storeId/theme-editor-preview/:themeId', getStorefrontThemeEditorPreview);
router.get('/:storeId/theme-editor-preview/:themeId/*path', getStorefrontThemeEditorPreviewFile);
router.get('/:storeId/blogs', listStorefrontBlogs);
router.get('/:storeId/blog-posts', listStorefrontBlogPosts);
router.get('/:storeId/blog-posts/by-slug/:slug', getStorefrontBlogPostBySlug);
router.get('/:storeId/pages', listStorefrontPages);
router.get('/:storeId/pages/by-handle/:urlHandle', getStorefrontPageByHandle);
router.get('/:storeId/menus', listStorefrontMenus);
router.get('/:storeId/menus/by-handle/:handle', getStorefrontMenuByHandle);
router.get('/:storeId/menus/:menuId', getStorefrontMenuById);
router.get('/:storeId/policies', getStorefrontPolicies);
router.get('/:storeId/policies/:policyType', getStorefrontPolicyByType);
router.post('/:storeId/contact-form-submissions', createStorefrontContactSubmission);
router.post('/:storeId/ai-form-submissions', aiFormLimiter, createAiFormSubmission);
router.get('/:storeId/lead-gen-forms/:formId', getStorefrontLeadGenForm);
router.post('/:storeId/lead-gen-forms/:formId/submit', submitStorefrontLeadGenForm);
router.get('/:storeId/clinic', getStorefrontClinic);
router.get('/:storeId/travel-packages', listStorefrontTravelPackages);
router.get('/:storeId/travel-packages/:packageId', getStorefrontTravelPackage);
router.post(
  '/:storeId/travel-packages/:packageId/enquiries',
  createStorefrontTravelPackageEnquiry
);
router.post('/:storeId/traveller-auth', travellerStorefrontAuth);
router.get('/:storeId/traveller-trips', listTravellerTrips);
router.get(
  '/:storeId/custom-theme-runtime',
  require('../controllers/webpanelStoreCustomThemeController').getStorefrontCustomThemeRuntime
);

module.exports = router;
