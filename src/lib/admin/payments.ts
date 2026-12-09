import { prisma } from "@/lib/prisma";
import { buildSection, type Sale } from "./payments-core";
import { monthKeys, monthLabel } from "./report-core";
import { chartDays, dayKeys, type TrackingRange } from "./tracking-core";

/**
 * QR businesses: no payment is recorded for them, so each one counts once at the price saved with it, on the day it was added.
 * A business without a saved price (should not happen once the migration ran) falls back to the Normal poster price.
 * Shops set up for table ordering are left out: they are not sold by QR.
 * ponytail: loads every sale and adds up in memory. Move to SQL sums past a few thousand businesses.
 */
export async function getPayments(range: TrackingRange) {
  const months = monthKeys(6);
  const days = dayKeys(chartDays(range));
  const [enabled, pricing] = await Promise.all([
    prisma.orderingSettings.findMany({ where: { isEnabled: true }, select: { shopId: true } }),
    prisma.posterPricing.findUniqueOrThrow({ where: { id: 1 }, select: { normalPrice: true } }),
  ]);
  const qrShops = await prisma.shop.findMany({ where: { id: { notIn: enabled.map((row) => row.shopId) } }, select: { id: true, name: true, businessCategory: true, createdAt: true, qrPrice: true } });

  const qrSales: Sale[] = qrShops.map((shop) => ({ id: shop.id, shopId: shop.id, name: shop.name, detail: `QR business · ${shop.businessCategory}`, amount: shop.qrPrice ?? pricing.normalPrice, at: shop.createdAt }));

  return {
    qr: buildSection(qrSales, months, days),
    qrPrice: pricing.normalPrice,
    labels: { thisMonth: monthLabel(months.at(-1)!), lastMonth: monthLabel(months.at(-2)!) },
  };
}
