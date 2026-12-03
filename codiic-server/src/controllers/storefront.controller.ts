import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import mongoose, { Types } from 'mongoose';
import { asyncErrorHandler, CustomError } from '../utils/error.utils';
import { InstalledThemes } from '../models/installed-themes.model';
import { Store } from '../models/store/store.model';
import { StoreCustomTheme } from '../models/store-custom-theme/store-custom-theme.model';
import {
  listCatalogThemeFilesFromS3,
  liquidTemplateNamesFromCatalogFiles,
  resolveAppliedStoreTheme,
} from '../utils/storefront-liquid.util';
import { resolveStorefrontThemeSource } from '../utils/storefront-theme-resolution.util';
import { publicObjectUrlForKey } from '../utils/theme-s3-ingest';
import { readStoreThemeConfigFile } from '../utils/theme-config.util';
import { resolveStoreThemeConfig } from '../utils/theme-pack.util';
import { StoreThemeConfig } from '../models/store-theme-config.model';
import { storeAndUserScopeOr } from '../utils/installed-themes-query.util';
import { sanitizeStorefrontThemeMediaUrls } from '../utils/storefront-theme-media.util';
// import { Product } from '../models/product.model';
// import { Store } from '../models/store.model';

// Render storefront with theme and products
export const renderStorefront = asyncErrorHandler(async (req: Request, res: Response) => {
  const { storeId } = req.params;
  const { themeId } = req.query as { themeId?: string };

  console.log('🔍 Rendering storefront for store:', storeId, 'theme:', themeId);

  if (!storeId) {
    throw new CustomError("Store ID is required", 400);
  }

  // Get store information (mock for now)
  const store = {
    _id: storeId,
    name: "My Store",
    description: "Welcome to my online store",
    logo: "",
    domain: `store${storeId}.codiic.com`
  };

  const storeDoc = await Store.findById(storeId).select("appliedTheme").lean();
  const appliedThemeId = themeId || (storeDoc?.appliedTheme ? String(storeDoc.appliedTheme) : null);
  if (!appliedThemeId) {
    throw new CustomError("No applied theme found for this store", 404);
  }

  const installedTheme = await InstalledThemes.findOne({
    $and: [
      { $or: storeAndUserScopeOr(String(storeId)) },
      { theme: new Types.ObjectId(appliedThemeId) },
      { uninstalledAt: null },
    ],
  }).populate('theme');

  const activeTheme = installedTheme?.theme as any;
  if (!activeTheme) {
    throw new CustomError("Applied theme is not installed for this store", 404);
  }

  // Get products for this store (mock for now)
  const products = [
    {
      _id: "product1",
      name: "Sample Product 1",
      description: "This is a sample product",
      price: 29.99,
      images: [],
      category: "Electronics",
      inStock: true
    },
    {
      _id: "product2", 
      name: "Sample Product 2",
      description: "Another sample product",
      price: 49.99,
      images: [],
      category: "Clothing",
      inStock: true
    }
  ];
  
  // Get theme files
  const storeThemeDir = path.join(process.cwd(), 'uploads', 'stores', storeId, 'themes', activeTheme._id.toString());
  
  // Check if theme files exist
  if (!fs.existsSync(storeThemeDir)) {
    throw new CustomError("Theme files not found", 404);
  }

  // Read the main HTML file
  const indexPath = path.join(storeThemeDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new CustomError("Theme index.html not found", 404);
  }

  let htmlContent = fs.readFileSync(indexPath, 'utf8');

  // Inject store data and products into the theme
  htmlContent = injectStoreData(htmlContent, {
    store,
    products,
    theme: activeTheme
  });

  // Set appropriate headers
  res.setHeader('Content-Type', 'text/html');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(htmlContent);
});

// Serve theme assets (CSS, JS, images)
export const serveThemeAsset = asyncErrorHandler(async (req: Request, res: Response) => {
  const { storeId, themeId, assetPath } = req.params;
  
  console.log('🔍 Serving theme asset:', { storeId, themeId, assetPath });

  // Construct the full path to the asset
  const storeThemeDir = path.join(process.cwd(), 'uploads', 'stores', storeId, 'themes', themeId);
  const fullAssetPath = path.join(storeThemeDir, assetPath);

  // Security check: ensure the asset is within the store theme directory
  const normalizedPath = path.normalize(fullAssetPath);
  const normalizedStoreDir = path.normalize(storeThemeDir);
  
  if (!normalizedPath.startsWith(normalizedStoreDir)) {
    throw new CustomError("Access denied", 403);
  }

  // Check if file exists
  if (!fs.existsSync(fullAssetPath)) {
    throw new CustomError("Asset not found", 404);
  }

  // Check if it's a file (not a directory)
  const stats = fs.statSync(fullAssetPath);
  if (!stats.isFile()) {
    throw new CustomError("Not a file", 400);
  }

  // Set appropriate content type based on file extension
  const ext = path.extname(fullAssetPath).toLowerCase();
  let contentType = 'text/plain';
  
  switch (ext) {
    case '.html':
      contentType = 'text/html';
      break;
    case '.css':
      contentType = 'text/css';
      break;
    case '.js':
      contentType = 'application/javascript';
      break;
    case '.json':
      contentType = 'application/json';
      break;
    case '.png':
      contentType = 'image/png';
      break;
    case '.jpg':
    case '.jpeg':
      contentType = 'image/jpeg';
      break;
    case '.gif':
      contentType = 'image/gif';
      break;
    case '.svg':
      contentType = 'image/svg+xml';
      break;
  }

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  
  // Stream the file
  const fileStream = fs.createReadStream(fullAssetPath);
  fileStream.pipe(res);
  
  fileStream.on('error', (error) => {
    console.error('❌ Error streaming asset:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error reading asset' });
    }
  });
});

// Get store data for API
export const getStoreData = asyncErrorHandler(async (req: Request, res: Response) => {
  const { storeId } = req.params;

  if (!storeId) {
    throw new CustomError("Store ID is required", 400);
  }

  // Get store information (mock for now)
  const store = {
    _id: storeId,
    name: "My Store",
    description: "Welcome to my online store",
    logo: "",
    domain: `store${storeId}.codiic.com`
  };

  const storeDoc = await Store.findById(storeId).select("appliedTheme").lean();
  const appliedThemeId = storeDoc?.appliedTheme ? String(storeDoc.appliedTheme) : null;

  let installedTheme: any = null;
  if (appliedThemeId && Types.ObjectId.isValid(appliedThemeId)) {
    installedTheme = await InstalledThemes.findOne({
      $and: [
        { $or: storeAndUserScopeOr(String(storeId)) },
        { theme: new Types.ObjectId(appliedThemeId) },
        { uninstalledAt: null },
      ],
    }).populate('theme');
  }
  
  // Get products (mock for now)
  const products = [
    {
      _id: "product1",
      name: "Sample Product 1",
      description: "This is a sample product",
      price: 29.99,
      images: [],
      category: "Electronics",
      inStock: true
    }
  ];

  res.json({
    success: true,
    data: {
      store: {
        _id: store._id,
        name: store.name,
        description: store.description,
        logo: store.logo,
        domain: store.domain
      },
      theme: installedTheme?.theme || null,
      products: products.map((product: any) => ({
        _id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        images: product.images,
        category: product.category,
        inStock: product.inStock
      }))
    }
  });
});

export const getStorefrontThemeRuntime = asyncErrorHandler(async (req: Request, res: Response) => {
  const { storeId } = req.params as { storeId: string };

  if (!storeId) {
    throw new CustomError("Store ID is required", 400);
  }

  const themeSource = await resolveStorefrontThemeSource(storeId);

  if (themeSource.kind === 'store-custom' && themeSource.storeCustomThemeId) {
    const customThemeId = themeSource.storeCustomThemeId;
    let themeName = themeSource.storeCustomThemeName ?? 'Custom theme';
    let resolvedConfig =
      themeSource.storeCustomThemeConfig && typeof themeSource.storeCustomThemeConfig === 'object'
        ? themeSource.storeCustomThemeConfig
        : null;

    if (!resolvedConfig) {
      const customDoc = await StoreCustomTheme.findOne({
        _id: customThemeId,
        storeId: new Types.ObjectId(storeId),
      }).lean();
      if (customDoc?.themeConfig && typeof customDoc.themeConfig === 'object') {
        resolvedConfig = customDoc.themeConfig as Record<string, unknown>;
        themeName = customDoc.themeName ?? themeName;
      }
    }

    if (resolvedConfig) {
      sanitizeStorefrontThemeMediaUrls(resolvedConfig);
      return res.status(200).json({
        success: true,
        data: {
          storeId,
          themeId: customThemeId,
          themeName,
          themeKind: 'store-custom',
          isStoreCustomTheme: true,
          remoteThemeJsUrl: null,
          remoteThemeCssUrl: null,
          themeConfig: resolvedConfig,
          runtimeBaseUrl: null,
          entryHtml: null,
          allThemeFiles: [],
          cssAssets: [],
          jsAssets: [],
          htmlUrls: [],
          cssUrls: [],
          jsUrls: [],
          fileUrls: [],
          liquid: {
            enabled: false,
            renderPagePath: null,
            templates: [],
          },
        },
      });
    }
  }

  if (themeSource.kind !== 'catalog' || !themeSource.catalogThemeId) {
    // Fallback: webpanel stores + their custom themes (incl. AI landing pages)
    // live in the webpanel database — same Mongo server, different db name.
    try {
      const wpDb = mongoose.connection.useDb(
        process.env.WEBPANEL_DB_NAME || 'wabapanel',
        { useCache: true }
      );
      const storeOid = new Types.ObjectId(storeId);
      const wpStore = await wpDb
        .collection('webpanel_stores')
        .findOne(
          { _id: storeOid },
          { projection: { appliedCustomThemeId: 1, storeName: 1 } }
        );
      const wpThemeId = wpStore?.appliedCustomThemeId;
      if (wpThemeId) {
        const wpTheme = await wpDb
          .collection('webpanel_store_custom_themes')
          .findOne({ _id: new Types.ObjectId(String(wpThemeId)) });
        const cfg = wpTheme?.themeConfig;
        if (cfg && typeof cfg === 'object') {
          const resolvedConfig = cfg as Record<string, unknown>;
          sanitizeStorefrontThemeMediaUrls(resolvedConfig);
          return res.status(200).json({
            success: true,
            data: {
              storeId,
              themeId: String(wpThemeId),
              themeName: wpTheme.themeName ?? 'Custom theme',
              themeKind: 'store-custom',
              isStoreCustomTheme: true,
              remoteThemeJsUrl: null,
              remoteThemeCssUrl: null,
              themeConfig: resolvedConfig,
              runtimeBaseUrl: null,
              entryHtml: null,
              allThemeFiles: [],
              cssAssets: [],
              jsAssets: [],
              htmlUrls: [],
              cssUrls: [],
              jsUrls: [],
              fileUrls: [],
              liquid: { enabled: false, renderPagePath: null, templates: [] },
            },
          });
        }
      }
    } catch (e) {
      console.warn('[storefront] webpanel theme fallback failed:', (e as Error)?.message || e);
    }
    return res.status(200).json({
      success: true,
      data: null,
      message: 'Applied theme record is missing',
    });
  }

  const resolved =
    themeSource.catalogResolved ?? (await resolveAppliedStoreTheme(storeId));
  if (!resolved) {
    return res.status(200).json({
      success: true,
      data: null,
      message: 'Applied theme record is missing',
    });
  }

  const theme = resolved.themeRecord;
  const customTheme = resolved.customThemeRecord;
  const installedTheme = resolved.installedRecord;

  const remoteThemeJsUrl = resolved.remoteThemeJsUrl;
  const remoteThemeCssUrl = resolved.remoteThemeCssUrl;

  // Remote React themes do not need a full S3 ListObjects of contentRoot (often the slowest step).
  const needsCatalogFileListing =
    !resolved.isCustomTheme && Boolean(resolved.s3Assets) && !remoteThemeJsUrl;

  const configFromFile = readStoreThemeConfigFile(storeId, resolved.appliedThemeId);
  const s3AssetsForPack = (theme?.s3Assets ?? resolved.s3Assets) as Parameters<
    typeof resolveStoreThemeConfig
  >[2];

  const [catalogFiles, configRow] = await Promise.all([
    needsCatalogFileListing && resolved.s3Assets
      ? listCatalogThemeFilesFromS3(resolved.s3Assets)
      : Promise.resolve([] as Array<{ relativePath: string; url: string }>),
    StoreThemeConfig.findOne({
      store: new Types.ObjectId(storeId),
      theme: new Types.ObjectId(resolved.appliedThemeId),
    }).lean(),
  ]);

  const themeConfig = await resolveStoreThemeConfig(
    (configRow?.config as Record<string, unknown>) ?? configFromFile ?? undefined,
    resolved.themePath,
    s3AssetsForPack
  );
  sanitizeStorefrontThemeMediaUrls(themeConfig);

  const liquidTemplates = liquidTemplateNamesFromCatalogFiles(catalogFiles);

  const byPath = new Map(catalogFiles.map((f) => [f.relativePath, f.url]));
  const urlFor = (rel: string) => byPath.get(rel) ?? null;

  const cssCandidates = [
    "assets/css/style.css",
    "assets/css/category.css",
    "assets/css/product.css",
    "assets/css/cart.css",
    "assets/css/checkout.css",
    "assets/css/account.css",
    "assets/css/order.css",
    "assets/css/contact.css",
    "assets/css/blog.css",
    "assets/css/blog-detail.css",
  ];
  const jsCandidates = [
    "assets/js/main.js",
    "assets/js/add-to-cart.js",
    "assets/js/cart.js",
    "assets/js/checkout.js",
    "assets/js/account.js",
    "assets/js/order.js",
    "assets/js/contact.js",
    "assets/js/blog.js",
    "assets/js/blog-detail.js",
    "assets/js/products-carousel.js",
    "assets/js/wishlist.js",
  ];

  const cssUrls = cssCandidates.map(urlFor).filter((u): u is string => Boolean(u));
  const jsUrls = jsCandidates.map(urlFor).filter((u): u is string => Boolean(u));
  const htmlAssets = catalogFiles
    .filter((f) => f.relativePath.toLowerCase().endsWith(".html"))
    .map((f) => f.relativePath);
  const htmlUrls = catalogFiles
    .filter((f) => f.relativePath.toLowerCase().endsWith(".html"))
    .map((f) => f.url);

  const contentRootPrefix = resolved.s3Assets?.contentRoot?.prefix;
  const runtimeBaseUrl = contentRootPrefix
    ? publicObjectUrlForKey(
        contentRootPrefix.endsWith("/") ? contentRootPrefix : `${contentRootPrefix}/`
      ).replace(/\/$/, "")
    : null;

  return res.status(200).json({
    success: true,
    data: {
      storeId,
      themeId: resolved.appliedThemeId,
      themeName: resolved.themeName,
      themeKind: 'catalog',
      isStoreCustomTheme: false,
      theme: resolved.isCustomTheme ? customTheme : theme,
      installedTheme: installedTheme
        ? {
            _id: String((installedTheme as { _id: unknown })._id),
            store: String((installedTheme as { store?: unknown }).store),
            theme: String((installedTheme as { theme?: unknown }).theme),
            installedAt: (installedTheme as { installedAt?: Date | null }).installedAt || null,
            uninstalledAt: (installedTheme as { uninstalledAt?: Date | null }).uninstalledAt || null,
          }
        : null,
      runtimeBaseUrl,
      entryHtml: htmlAssets.includes("index.html") ? "index.html" : htmlAssets[0] || null,
      allThemeFiles: catalogFiles.map((f) => f.relativePath),
      cssAssets: cssCandidates.filter((c) => byPath.has(c)),
      jsAssets: jsCandidates.filter((j) => byPath.has(j)),
      htmlUrls,
      cssUrls,
      jsUrls,
      fileUrls: catalogFiles.map((f) => f.url),
      liquid: {
        enabled: liquidTemplates.includes("index"),
        renderPagePath: `/storefront/${storeId}/render/page`,
        templates: liquidTemplates,
      },
      remoteThemeJsUrl,
      remoteThemeCssUrl,
      themeConfig,
    },
  });
});

// Helper function to inject store data into HTML
function injectStoreData(html: string, data: any): string {
  const { store, products, theme } = data;

  // Create a script tag with store data
  const storeDataScript = `
    <script>
      window.codiic_STORE_DATA = {
        store: ${JSON.stringify({
          _id: store._id,
          name: store.name,
          description: store.description,
          logo: store.logo,
          domain: store.domain
        })},
        products: ${JSON.stringify(products.map((product: any) => ({
          _id: product._id,
          name: product.name,
          description: product.description,
          price: product.price,
          images: product.images,
          category: product.category,
          inStock: product.inStock
        })))},
        theme: ${JSON.stringify({
          _id: theme._id,
          name: theme.name,
          description: theme.description,
          category: theme.category
        })}
      };
    </script>
  `;

  // Inject the script before closing head tag
  html = html.replace('</head>', `${storeDataScript}</head>`);

  // Replace common placeholders
  html = html.replace(/\{\{store\.name\}\}/g, store.name || 'My Store');
  html = html.replace(/\{\{store\.description\}\}/g, store.description || '');
  html = html.replace(/\{\{store\.logo\}\}/g, store.logo || '');
  html = html.replace(/\{\{theme\.name\}\}/g, theme.name || 'Default Theme');

  // Add product grid if products exist
  if (products.length > 0) {
    const productGrid = generateProductGrid(products);
    html = html.replace('<!-- PRODUCTS_GRID -->', productGrid);
    html = html.replace(/\{\{products\.grid\}\}/g, productGrid);
  }

  return html;
}

// Helper function to generate product grid HTML
function generateProductGrid(products: any[]): string {
  return `
    <div class="products-grid">
      ${products.map(product => `
        <div class="product-card" data-product-id="${product._id}">
          <div class="product-image">
            ${product.images && product.images.length > 0 
              ? `<img src="${product.images[0]}" alt="${product.name}" />`
              : '<div class="no-image">No Image</div>'
            }
          </div>
          <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description || ''}</p>
            <div class="product-price">$${product.price || 0}</div>
            <div class="product-stock ${product.inStock ? 'in-stock' : 'out-of-stock'}">
              ${product.inStock ? 'In Stock' : 'Out of Stock'}
            </div>
            <button class="add-to-cart-btn" ${!product.inStock ? 'disabled' : ''}>
              Add to Cart
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}
