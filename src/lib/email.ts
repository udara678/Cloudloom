import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { BRAND } from "@/lib/brand";

export interface OrderEmailPayload {
  orderNumber: string;
  email: string;
  customerName: string;
  currency: CurrencyCode;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  paymentProvider: string;
  paymentStatus: string;
  items: {
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPriceAmount: number;
  }[];
}

function buildOrderConfirmationHtml(order: OrderEmailPayload): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`;

  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #E4E3DD;font-size:13px;color:#111111;">
          <strong>${item.productName}</strong><br/>
          <span style="color:#6B6B68;font-size:12px;">${item.variantLabel} × ${item.quantity}</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #E4E3DD;font-size:13px;color:#111111;text-align:right;">
          ${formatMoney(item.unitPriceAmount * item.quantity, order.currency)}
        </td>
      </tr>`
    )
    .join("");

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#FFFFFF;color:#111111;padding:32px;border:1px solid #E4E3DD;">
      <p style="font-size:12px;letter-spacing:0.24em;text-transform:uppercase;font-weight:700;margin:0 0 24px;">${BRAND.name}</p>
      <h1 style="font-size:22px;font-weight:600;margin:0 0 8px;">Order Confirmed — ${order.orderNumber}</h1>
      <p style="font-size:14px;color:#6B6B68;line-height:1.6;margin:0 0 24px;">
        Thank you, ${order.customerName}. Your CLOUDLOOM Drop 01 garments are being prepared for dispatch.
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        ${rowsHtml}
      </table>
      <div style="font-size:13px;line-height:1.8;border-top:1px solid #111111;padding-top:12px;">
        <div>Subtotal: <strong>${formatMoney(order.subtotalAmount, order.currency)}</strong></div>
        ${order.discountAmount > 0 ? `<div>Discount: <strong>-${formatMoney(order.discountAmount, order.currency)}</strong></div>` : ""}
        <div>Shipping: <strong>${order.shippingAmount === 0 ? "FREE EXPRESS" : formatMoney(order.shippingAmount, order.currency)}</strong></div>
        <div style="font-size:16px;margin-top:8px;">Total: <strong>${formatMoney(order.totalAmount, order.currency)}</strong></div>
        <div style="font-size:12px;color:#6B6B68;margin-top:4px;">Payment: ${order.paymentProvider} (${order.paymentStatus})</div>
      </div>
      <div style="margin-top:28px;">
        <a href="${trackUrl}" style="display:inline-block;background:#111111;color:#FFFFFF;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;font-weight:600;">
          Track Your Order
        </a>
      </div>
      <p style="margin-top:32px;font-size:11px;color:#6B6B68;">
        Questions? Contact ${BRAND.supportEmail} · ${BRAND.studioLocation}
      </p>
    </div>
  `;
}

/**
 * Dispatches branded transactional email via Resend when RESEND_API_KEY is configured,
 * or logs a clean preview in local development.
 */
export async function sendOrderConfirmationEmail(
  order: OrderEmailPayload
): Promise<{ sent: boolean; mode: "resend" | "console_preview" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "CLOUDLOOM <orders@cloudloom.studio>";

  if (!apiKey) {
    console.info(
      `[EMAIL_PREVIEW] Order Confirmation queued for ${order.email} | Order ${order.orderNumber} | Total ${formatMoney(order.totalAmount, order.currency)}`
    );
    return { sent: false, mode: "console_preview" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [order.email],
        subject: `Order Confirmed — ${order.orderNumber} | ${BRAND.name}`,
        html: buildOrderConfirmationHtml(order),
      }),
    });

    if (!res.ok) {
      console.error("[RESEND_API_ERROR]", await res.text());
      return { sent: false, mode: "resend" };
    }
    return { sent: true, mode: "resend" };
  } catch (err) {
    console.error("[EMAIL_DISPATCH_ERROR]", err);
    return { sent: false, mode: "resend" };
  }
}

export async function sendShippingNotificationEmail(params: {
  orderNumber: string;
  email: string;
  trackingCarrier: string;
  trackingNumber: string;
}): Promise<{ sent: boolean; mode: "resend" | "console_preview" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "CLOUDLOOM <orders@cloudloom.studio>";

  if (!apiKey) {
    console.info(
      `[EMAIL_PREVIEW] Shipping Update queued for ${params.email} | Order ${params.orderNumber} | ${params.trackingCarrier}: ${params.trackingNumber}`
    );
    return { sent: false, mode: "console_preview" };
  }

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(params.orderNumber)}&email=${encodeURIComponent(params.email)}`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.email],
        subject: `Your Order Has Shipped — ${params.orderNumber} | ${BRAND.name}`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;border:1px solid #E4E3DD;color:#111111;">
            <p style="font-size:12px;letter-spacing:0.24em;text-transform:uppercase;font-weight:700;">${BRAND.name}</p>
            <h1 style="font-size:22px;font-weight:600;">Dispatched — ${params.orderNumber}</h1>
            <p style="font-size:14px;color:#6B6B68;line-height:1.6;">
              Your garments are on the way via <strong>${params.trackingCarrier}</strong>.<br/>
              Tracking Number: <strong style="font-family:monospace;color:#111111;">${params.trackingNumber}</strong>
            </p>
            <p style="margin-top:24px;">
              <a href="${trackUrl}" style="display:inline-block;background:#111111;color:#FFFFFF;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;font-weight:600;">
                Track Live Status
              </a>
            </p>
          </div>
        `,
      }),
    });
    return { sent: res.ok, mode: "resend" };
  } catch (err) {
    console.error("[SHIPPING_EMAIL_ERROR]", err);
    return { sent: false, mode: "resend" };
  }
}
