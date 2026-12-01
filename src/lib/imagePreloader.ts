/**
 * Eagerly warms and retains decoded browser Image objects for every active CardQuant
 * illustration so navigating between chapters renders visuals instantaneously.
 */

export const APP_IMAGE_ASSETS: string[] = [
  '/src/assets/images/comic_coffee_shop_1795933031389.jpg',
  '/src/assets/images/comic_laptop_store_1795933032287.jpg',
  '/src/assets/images/comic_issuer_economics_1795932268633.jpg',
  '/src/assets/images/comic_global_regions_1795932267696.jpg',
  '/src/assets/images/comic_network_loops_1795937022430.jpg',
  '/src/assets/images/comic_cobrand_partner_1795937022612.jpg',
  '/src/assets/images/comic_pnl_waterfall_1795937024245.jpg',
  '/src/assets/images/comic_history_timeline_1795937024259.jpg',
  '/src/assets/images/treasury_abs_securitization_1795948209963.jpg',
  '/src/assets/images/loyalty_breakage_accounting_1795948041060.jpg',
  '/src/assets/images/comic_lifecycle_journey_1795932268991.jpg',
  '/src/assets/images/comic_bureau_scorecard_1795937023788.jpg',
  '/src/assets/images/disputes_ce3_chargeback_1795948210702.jpg',
  '/src/assets/images/comic_ml_scorecard_1795932268584.jpg',
  '/src/assets/images/comic_future_graph_ai_1795932269352.jpg',
  '/src/assets/images/comic_nextgen_formfactor_1795937025544.jpg',
  '/src/assets/images/agentic_commerce_mandates_1795948209602.jpg',
  '/src/assets/images/open_banking_upi_credit_1795947187742.jpg',
  '/src/assets/images/form_factor_biometric_1795931090332.jpg',
  '/src/assets/images/form_factor_numberless_1795931090529.jpg',
  '/src/assets/images/form_factor_dynamic_cvv_1795931090473.jpg',
];

const decodedImageCache = new Set<string>();
const retainedImages = new Map<string, HTMLImageElement>();
const inflightLoads = new Map<string, Promise<void>>();
let backgroundWarmStarted = false;

export function isImageDecoded(src: string): boolean {
  return decodedImageCache.has(src);
}

export function markImageDecoded(src: string): void {
  if (src) {
    decodedImageCache.add(src);
  }
}

export function preloadImage(src: string): Promise<void> {
  if (!src) return Promise.resolve();
  if (decodedImageCache.has(src)) return Promise.resolve();

  const existing = inflightLoads.get(src);
  if (existing) return existing;

  const task = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    retainedImages.set(src, img);

    const finish = () => {
      decodedImageCache.add(src);
      inflightLoads.delete(src);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onerror = () => {
      retainedImages.delete(src);
      inflightLoads.delete(src);
      resolve();
    };

    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
  });

  inflightLoads.set(src, task);
  return task;
}

export function preloadAppImages(priorityUrls: string[] = []): void {
  if (typeof window === 'undefined' || backgroundWarmStarted) return;
  backgroundWarmStarted = true;

  const ordered = Array.from(new Set([...priorityUrls, ...APP_IMAGE_ASSETS]));

  const runQueue = async () => {
    const concurrency = 6;
    let cursor = 0;

    const worker = async () => {
      while (cursor < ordered.length) {
        const idx = cursor++;
        await preloadImage(ordered[idx]);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
  };

  void runQueue();
}
