const REFUND_REQUEST_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const getRefundRequestWindow = (item, now = Date.now()) => {
  if (
    item?.refundsEnabled !== true
    || item.fulfillmentStatus !== "Delivered"
    || !item.deliveredAt
  ) {
    return { eligible: false, expired: false };
  }

  const deliveredAt = new Date(item.deliveredAt).getTime();
  if (!Number.isFinite(deliveredAt) || deliveredAt > now) {
    return { eligible: false, expired: false };
  }

  const expired = now >= deliveredAt + REFUND_REQUEST_WINDOW_MS;
  return { eligible: !expired, expired };
};
