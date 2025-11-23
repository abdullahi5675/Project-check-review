// backend/utils/generators.js - NEW
export function generateTrackingCode() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `TRK-${timestamp}-${random}`.toUpperCase();
}

export function generateInvoiceNumber() {
  const timestamp = Date.now().toString(36);
  return `INV-${timestamp}`.toUpperCase();
}