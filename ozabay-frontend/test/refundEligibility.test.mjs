import assert from "node:assert/strict";
import test from "node:test";
import { getRefundRequestWindow } from "../src/utils/refundEligibility.js";

const deliveredAt = "2026-11-01T12:00:00.000Z";
const deliveredTime = new Date(deliveredAt).getTime();

test("refund requests require the product opt-in and delivery", () => {
  assert.deepEqual(
    getRefundRequestWindow(
      { fulfillmentStatus: "Delivered", deliveredAt },
      deliveredTime + 1,
    ),
    { eligible: false, expired: false },
  );
  assert.deepEqual(
    getRefundRequestWindow(
      { refundsEnabled: true, fulfillmentStatus: "Shipped", deliveredAt },
      deliveredTime + 1,
    ),
    { eligible: false, expired: false },
  );
});

test("the seven-day request window includes delivery time and ends at seven days", () => {
  const item = {
    refundsEnabled: true,
    fulfillmentStatus: "Delivered",
    deliveredAt,
  };

  assert.deepEqual(getRefundRequestWindow(item, deliveredTime), {
    eligible: true,
    expired: false,
  });
  assert.deepEqual(
    getRefundRequestWindow(item, deliveredTime + 7 * 24 * 60 * 60 * 1000 - 1),
    { eligible: true, expired: false },
  );
  assert.deepEqual(
    getRefundRequestWindow(item, deliveredTime + 7 * 24 * 60 * 60 * 1000),
    { eligible: false, expired: true },
  );
});
