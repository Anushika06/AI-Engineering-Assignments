import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { PRODUCT_TYPES, inventory } from '../data/inventory.js';
import { offers } from '../data/offers.js';

// ------------------------------------------------------------------ query_inventory

export function queryInventory({ type, budgetMax, brand }) {
  const wantedBrand = brand?.trim().toLowerCase();
  const items = inventory
    .filter((item) => (type ? item.type === type : true))
    .filter((item) => (budgetMax !== undefined ? item.priceINR <= budgetMax : true))
    .filter((item) => (wantedBrand ? item.brand.toLowerCase() === wantedBrand : true))
    .sort((a, b) => a.priceINR - b.priceINR);

  return {
    filters: { type: type ?? 'any', budgetMax: budgetMax ?? 'none', brand: brand ?? 'any' },
    count: items.length,
    items,
    note: items.length === 0 ? 'GadgetHub has no product matching these filters.' : undefined,
  };
}

export const queryInventoryTool = tool(async (input) => JSON.stringify(queryInventory(input)), {
  name: 'query_inventory',
  description:
    'Search the GadgetHub store inventory. Filters are all optional: product type, maximum list price in INR, and brand. ' +
    'Returns matching items sorted by price with sku, title, brand, priceINR, keyFeatures, warrantyMonths and inStock.',
  schema: z.object({
    type: z.enum(PRODUCT_TYPES).optional().describe('Product type to look for.'),
    budgetMax: z.number().positive().optional().describe('Maximum list price in INR.'),
    brand: z.string().optional().describe('Exact brand name, e.g. Samsung.'),
  }),
});

// ------------------------------------------------------------------ get_store_offers

const today = () => new Date().toISOString().slice(0, 10);

function discountFor(offer, priceINR) {
  if (offer.flatINR) return offer.flatINR;
  if (offer.percent) return Math.min(Math.round((priceINR * offer.percent) / 100), offer.capINR ?? Infinity);
  return 0; // gift offers do not change the price
}

export function getStoreOffers({ sku }) {
  const item = inventory.find((entry) => entry.sku === sku.trim().toUpperCase());
  if (!item) {
    return { found: false, sku, message: 'No GadgetHub product has this SKU.' };
  }

  const active = offers
    .filter((offer) => offer.sku === item.sku && offer.validTill >= today())
    .map((offer) => ({ ...offer, priceDiscountINR: discountFor(offer, item.priceINR) }));

  // Offers are not stacked: the effective price uses the single best price discount.
  const best = active.reduce((top, offer) => (offer.priceDiscountINR > (top?.priceDiscountINR ?? 0) ? offer : top), null);

  return {
    found: true,
    sku: item.sku,
    title: item.title,
    listPriceINR: item.priceINR,
    inStock: item.inStock,
    activeOffers: active,
    bestOfferId: best?.offerId ?? null,
    bestDiscountINR: best?.priceDiscountINR ?? 0,
    effectivePriceINR: item.priceINR - (best?.priceDiscountINR ?? 0),
    stackingRule: 'Only one price discount applies per order; the best one is used for effectivePriceINR.',
  };
}

export const getStoreOffersTool = tool(async (input) => JSON.stringify(getStoreOffers(input)), {
  name: 'get_store_offers',
  description:
    'Get the currently active GadgetHub offers (bank discounts, exchange bonuses, coupons, free gifts) for one SKU. ' +
    'Returns each offer with its computed rupee discount, plus the best single discount and the resulting effectivePriceINR.',
  schema: z.object({
    sku: z.string().min(3).describe('GadgetHub SKU such as GH-PH-101.'),
  }),
});
