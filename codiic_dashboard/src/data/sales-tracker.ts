export const SALES_TOOLS = {
  orders: "https://crm-360.codiic.com/client/orders",
  catalogs: "https://crm-360.codiic.com/client/catalogs",
  analytics: "https://crm-360.codiic.com/client/analytics",
  leads: "https://crm-360.codiic.com/client/lead-dashboard",
  website: "https://crm-360.codiic.com/client/online-store",
  ctwa: "https://crm-360.codiic.com/client/ctwa-ads",
  shortLinks: "https://crm-360.codiic.com/client/short-links",
  broadcasts: "https://crm-360.codiic.com/client/broadcasts",
  transactions: "https://crm-360.codiic.com/client/transactions",
  crm: "https://crm-360.codiic.com/client/crm",
  whatsapp: "https://crm-360.codiic.com/client/chat?channel=whatsapp",
};

export const SALES_PRODUCTS = [
  { id: "chair", name: "Nordic Oak Chair", units: 84, revenue: 249900, orderCosts: 103900, rto: 2800, adSpend: 21000, broadcast: 1500 },
  { id: "gift", name: "Festive Gift Box", units: 140, revenue: 171500, orderCosts: 76000, rto: 3250, adSpend: 25600, broadcast: 2000 },
  { id: "tote", name: "Canvas Tote Bag", units: 88, revenue: 61500, orderCosts: 34400, rto: 1830, adSpend: 16900, broadcast: 1500 },
] as const;

export const SALES_CHANNELS = [
  { id: "storefront", name: "Organic storefront", icon: "/icons/website-builder.svg" },
  { id: "ctwa", name: "Click-to-WhatsApp ads", icon: "/integrations/whatsapp-business.png" },
  { id: "instagram", name: "Instagram DM", icon: "/integrations/instagram.svg" },
  { id: "broadcast", name: "WhatsApp broadcast", icon: "/icons/workflow-automation.svg" },
] as const;

type ProductId = (typeof SALES_PRODUCTS)[number]["id"];
type ChannelId = (typeof SALES_CHANNELS)[number]["id"];

export const SAMPLE_DATES = Array.from({ length: 30 }, (_, day) =>
  new Date(Date.UTC(2026, 10, 10 + day)).toISOString().slice(0, 10),
);
export const FIRST_SAMPLE_DATE = SAMPLE_DATES[0];
export const LAST_SAMPLE_DATE = SAMPLE_DATES[SAMPLE_DATES.length - 1];

export interface SalesRow {
  product: ProductId;
  channel: ChannelId;
  date: string;
  cod: boolean;
  revenue: number;
  orderCosts: number;
  rto: number;
  adSpend: number;
  broadcast: number;
}

const WEIGHTS = [6, 8, 7, 10, 9, 11, 7, 8, 10, 9, 7, 14, 12, 8, 11, 13, 9, 10, 12, 15, 10, 13, 12, 17, 15, 10, 14, 13, 19, 16];
const totalWeight = WEIGHTS.reduce((sum, weight) => sum + weight, 0);
let cumulativeWeight = 0;
const dayThresholds = WEIGHTS.map((weight) => (cumulativeWeight += weight) / totalWeight);

// Allocate integer rupees without losing any amount to rounding.
function share(total: number, index: number, count: number) {
  return Math.floor(total * (index + 1) / count) - Math.floor(total * index / count);
}

export const SAMPLE_SALES: SalesRow[] = SALES_PRODUCTS.flatMap((sku, skuIndex) => {
  const rows = Array.from({ length: sku.units }, (_, index) => {
    const day = dayThresholds.findIndex((threshold) => (index + 0.5) / sku.units < threshold);
    const channel = SALES_CHANNELS[(index + skuIndex + Math.floor(index / 7)) % SALES_CHANNELS.length].id;
    return { index, day, channel, cod: (index + skuIndex) % 5 < 2 };
  });
  const adRows = rows.filter(({ channel }) => channel === "ctwa" || channel === "instagram");
  const broadcastRows = rows.filter(({ channel }) => channel === "broadcast");
  const codRows = rows.filter(({ cod }) => cod);

  return rows.map((row) => {
    const adIndex = adRows.indexOf(row);
    const broadcastIndex = broadcastRows.indexOf(row);
    const codIndex = codRows.indexOf(row);
    const rto = codIndex < 0 ? 0 : share(sku.rto, codIndex, codRows.length);
    return {
      date: SAMPLE_DATES[row.day],
      product: sku.id,
      channel: row.channel,
      cod: row.cod,
      revenue: share(sku.revenue, row.index, sku.units),
      orderCosts: share(sku.orderCosts - sku.rto, row.index, sku.units) + rto,
      rto,
      adSpend: adIndex < 0 ? 0 : share(sku.adSpend, adIndex, adRows.length),
      broadcast: broadcastIndex < 0 ? 0 : share(sku.broadcast, broadcastIndex, broadcastRows.length),
    };
  });
});

export function summarizeSales(rows: SalesRow[]) {
  const totals = rows.reduce(
    (sum, row) => ({
      revenue: sum.revenue + row.revenue,
      orderCosts: sum.orderCosts + row.orderCosts,
      rto: sum.rto + row.rto,
      adSpend: sum.adSpend + row.adSpend,
      broadcast: sum.broadcast + row.broadcast,
      cod: sum.cod + Number(row.cod),
    }),
    { revenue: 0, orderCosts: 0, rto: 0, adSpend: 0, broadcast: 0, cod: 0 },
  );
  const marketing = totals.adSpend + totals.broadcast;
  const profit = totals.revenue - totals.orderCosts - marketing;
  return {
    ...totals,
    orders: rows.length,
    marketing,
    profit,
    margin: totals.revenue ? profit / totals.revenue : 0,
    aov: rows.length ? totals.revenue / rows.length : 0,
  };
}

export const SALES_CAPABILITIES = [
  { title: "15-minute refresh cadence", icon: "/icons/analytics-reports.svg", detail: "See new orders, status changes, refunds, and performance summaries on the planned 15-minute refresh cycle when the tracker is enabled." },
  { title: "SKU-level COGS and margin", icon: "/icons/product-library.svg", detail: "Map unit cost, packaging, and shipping to catalog items. Review profit after the costs included in the tracker." },
  { title: "COD, prepaid, and RTO", icon: "/icons/sales-tracker.svg", detail: "Separate payment types and review how cancelled orders, refunds, and return-to-origin charges affect margins." },
  { title: "Channel-by-channel breakdown", icon: "/icons/integrations.svg", detail: "Compare website, WhatsApp commerce, Instagram DM orders, and broadcasts in the same reporting view." },
  { title: "Campaign attribution", icon: "/icons/ad-library.svg", detail: "Use connected CTWA campaigns and tracked short links to associate eligible orders with campaign sources and compare attributed revenue with ad spend." },
  { title: "Exportable financial reports", icon: "/icons/portfolio.svg", detail: "Use Analytics and Transactions to review order and SKU summaries for accounting. Check tax treatment with your accountant before using an export in a filing." },
];

export const SALES_SETUP = [
  { title: "Add product costs", module: "Product Catalogs", href: SALES_TOOLS.catalogs, detail: "Add unit cost, packaging, and expected shipping for each SKU. Those inputs drive the order-level cost and margin breakdown." },
  { title: "Connect storefront and chat orders", module: "Order Management", href: SALES_TOOLS.orders, detail: "Connect your website, WhatsApp catalog, and eligible campaign sources. Review completed, pending, cancelled, and returned orders in Order Management." },
  { title: "Review profit and attribution", module: "Analytics", href: SALES_TOOLS.analytics, detail: "Check recognised sales, cost adjustments, ad spend, and results by SKU or channel. Pair Analytics with Lead Dashboard, CTWA Ads, and Short Links to investigate attribution." },
];

export const SALES_FAQ = [
  ["How often does the tracker update?", "The planned standalone tracker has a 15-minute refresh cadence when enabled. The interactive preview uses a fixed dataset and changes when you select a different date range."],
  ["How are COD cancellations and RTO costs handled?", "Use the status in Order Management to distinguish paid, pending, cancelled, and returned orders. The illustrated tracker excludes unrecognised sales and includes recorded RTO costs as a deduction. COD payment status and net profit are separate views."],
  ["Can I track sales from my website and WhatsApp chats?", "Yes, when connected storefront and chat orders are recorded in Order Management. The tracker can also compare Instagram orders and tagged campaign sources where those records are available."],
  ["Is the sample net profit a full accounting P&L?", "The example subtracts SKU, packaging, shipping, RTO, ad and broadcast costs from sales. Taxes, salaries, overhead and other expenses sit outside this sample. Use your accounting records for a full P&L."],
] as const;
