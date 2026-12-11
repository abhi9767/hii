import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Order } from '../types';

const SAFE_RECEIPT_RE =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

interface OrderInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
  onOpenScreenshot?: (order: Order) => void;
}

export function OrderInvoiceModal({
  order,
  onClose,
  onOpenScreenshot,
}: OrderInvoiceModalProps) {
  const [internalLightboxOpen, setInternalLightboxOpen] = useState(false);

  if (!order) return null;

  const isSettled =
    order.paymentStatus === 'verified' ||
    order.paymentStatus === 'cod_collected';
  const netPreDelivery = Math.max(0, order.subtotalNpr - order.discountNpr);
  const deliveryNpr = Math.max(0, order.deliveryFeeNpr ?? 0);
  const hasReceipt =
    Boolean(order.paymentReceiptUrl) &&
    SAFE_RECEIPT_RE.test(order.paymentReceiptUrl!);

  const handleOpenScreenshot = () => {
    if (!hasReceipt) return;
    if (onOpenScreenshot) {
      onOpenScreenshot(order);
    } else {
      setInternalLightboxOpen(true);
    }
  };

  return (
    <div
      data-invoice-print="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="carenest-invoice-title"
      className="fixed inset-0 z-50 bg-[#12141C]/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:bg-white print:p-0"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white border border-[#12141C]/15 shadow-2xl overflow-hidden my-auto print:shadow-none print:border-0">
        {/* Top Header */}
        <div className="bg-[#153B24] text-white px-6 py-4 flex items-center justify-between gap-4 print:bg-white print:text-[#12141C] print:border-b print:border-[#12141C]/20">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-emerald-200 print:text-[#153B24]" />
            <div>
              <h2
                id="carenest-invoice-title"
                className="font-display text-lg font-semibold"
              >
                CareNest Tax Invoice &amp; Order Receipt
              </h2>
              <p className="text-[11px] font-mono text-emerald-200 print:text-[#12141C]/65">
                Skin AID by CareNest · Invoice #{order.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white text-[#153B24] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Invoice Body */}
        <div className="p-6 space-y-5 text-xs text-[#12141C]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#12141C]/10">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#12141C]/50">
                Seller &amp; Fulfillment
              </p>
              <p className="font-semibold text-sm text-[#153B24]">
                CareNest Nepal Pvt. Ltd.
              </p>
              <p className="text-[#12141C]/70">
                Brand: Skin AID by CareNest
              </p>
              <p className="text-[#12141C]/65">
                3P GMP Lab: Phytomax Care Pvt. Ltd., Bharatpur-16, Chitwan
              </p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#12141C]/50">
                Billed &amp; Shipped To
              </p>
              <p className="font-semibold text-sm text-[#12141C]">
                {order.customerName}
              </p>
              <p className="text-[#12141C]/75">
                {order.address}, {order.city}
              </p>
              <p className="font-mono text-[#12141C]/75">{order.phone}</p>
              <p className="text-[11px] text-[#12141C]/55">
                Order Date: {order.date} · {order.courierChannel}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-xl border border-[#12141C]/10 overflow-hidden">
            <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#12141C]/10 flex justify-between font-semibold text-[11px] uppercase tracking-wider text-[#12141C]/60">
              <span>Formulations &amp; Description</span>
              <span>Amount (NPR)</span>
            </div>
            <div className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-sm text-[#12141C]">
                  {order.itemsSummary}
                </p>
                {order.deliveryZoneLabel && (
                  <p className="text-[11px] text-[#12141C]/60">
                    Delivery Zone: {order.deliveryZoneLabel}
                  </p>
                )}
                {order.promoCodeUsed && (
                  <p className="text-[11px] text-[#153B24] font-mono">
                    Offer Applied: {order.promoCodeUsed}{' '}
                    {order.promoLabel ? `(${order.promoLabel})` : ''}
                  </p>
                )}
              </div>
              <p className="font-mono font-semibold text-sm tabular-nums whitespace-nowrap">
                NPR {order.subtotalNpr.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="rounded-xl bg-[#FAF8F5] border border-[#12141C]/10 p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-[#12141C]/65">Catalog Subtotal</span>
              <span className="font-mono tabular-nums">
                NPR {order.subtotalNpr.toLocaleString()}
              </span>
            </div>
            {order.discountNpr > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount / Promo Savings</span>
                <span className="font-mono tabular-nums">
                  -NPR {order.discountNpr.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#12141C]/65">Taxable Goods Value (Incl. VAT)</span>
              <span className="font-mono tabular-nums">
                NPR {netPreDelivery.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#12141C]/65">
                Courier Shipping ({order.courierChannel})
              </span>
              <span className="font-mono tabular-nums">
                {deliveryNpr === 0
                  ? 'FREE'
                  : `NPR ${deliveryNpr.toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#12141C]/12 text-sm font-bold text-[#12141C]">
              <span>Grand Total Payable</span>
              <span className="font-mono tabular-nums text-[#153B24]">
                NPR {order.totalNpr.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment Proof Summary */}
          <div className="rounded-xl border border-[#12141C]/10 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="font-semibold text-[#12141C] inline-flex items-center gap-1.5">
                  {isSettled ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#153B24]" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                  )}
                  <span>
                    Payment: {order.paymentMethod} (
                    {isSettled ? 'Settled / Verified' : order.paymentStatus.replace('_', ' ')})
                  </span>
                </p>
                {order.paymentTransactionId && (
                  <p className="font-mono text-[11px] text-[#153B24]">
                    TXN / Trace ID: {order.paymentTransactionId}
                  </p>
                )}
                {order.paymentRemarks && (
                  <p className="text-[11px] text-[#12141C]/65 italic">
                    Note: {order.paymentRemarks}
                  </p>
                )}
                {order.paymentSubmittedAt && (
                  <p className="text-[11px] text-[#12141C]/55">
                    Submitted: {order.paymentSubmittedAt}
                  </p>
                )}
                {order.paymentVerifiedAt && (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Confirmed: {order.paymentVerifiedAt}
                  </p>
                )}
              </div>
              <div className="text-right text-[11px] text-[#12141C]/55">
                <p>Fulfillment Status: <strong>{order.status}</strong></p>
                <p>CareNest Official Digital Receipt</p>
              </div>
            </div>

            {hasReceipt && (
              <div className="pt-2.5 border-t border-[#12141C]/10 flex items-center justify-between gap-3 print:hidden">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={handleOpenScreenshot}
                    className="w-12 h-12 rounded-lg overflow-hidden border border-[#153B24]/25 bg-[#FAF8F5] shrink-0 cursor-pointer hover:ring-2 hover:ring-[#153B24]"
                    aria-label={`Preview payment screenshot for order ${order.id}`}
                  >
                    <img
                      src={order.paymentReceiptUrl}
                      alt={`Payment proof thumbnail for order ${order.id}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#153B24]">
                      Payment Screenshot Attached
                    </p>
                    <p className="text-[11px] text-[#12141C]/60 truncate">
                      {order.paymentReceivingId || `${order.paymentMethod} receipt`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleOpenScreenshot}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#153B24] hover:bg-[#0F2C1B] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <FileImage className="w-3.5 h-3.5" />
                  <span>Open Screenshot</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fallback Full-Size Screenshot Lightbox when opened directly from shopper/store view */}
      {internalLightboxOpen && hasReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Payment screenshot for order ${order.id}`}
          onClick={() => setInternalLightboxOpen(false)}
          className="fixed inset-0 z-[60] bg-[#12141C]/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#12141C]/15 shadow-2xl overflow-hidden"
          >
            <div className="bg-[#12141C] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-sm">
                  Payment Screenshot · #{order.id}
                </h3>
                <p className="text-[11px] font-mono text-emerald-300">
                  {order.paymentMethod} · TXN: {order.paymentTransactionId || 'Recorded'} · NPR{' '}
                  {order.totalNpr.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInternalLightboxOpen(false)}
                aria-label="Close screenshot"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#FAF8F5] flex flex-col items-center gap-3">
              <img
                src={order.paymentReceiptUrl}
                alt={`Full payment screenshot for order ${order.id}`}
                className="max-h-[70vh] w-auto rounded-xl border border-[#12141C]/10 bg-white object-contain"
              />
              <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-[#12141C]/70">
                <span>
                  {order.paymentSubmittedAt
                    ? `Submitted ${order.paymentSubmittedAt}`
                    : `Customer: ${order.customerName}`}
                </span>
                <a
                  href={order.paymentReceiptUrl}
                  download={`carenest-receipt-${order.id}.jpg`}
                  className="px-3 py-1.5 rounded-lg border border-[#12141C]/15 bg-white hover:border-[#153B24] text-[#153B24] font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save Image</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
