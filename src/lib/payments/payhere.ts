import crypto from "crypto";

export interface PayHereCheckoutPayload {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: "LKR" | "USD";
  amount: string; // Formatted to 2 decimal places e.g. "24500.00"
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
}

export function isPayHereConfigured(): boolean {
  return Boolean(
    process.env.PAYHERE_MERCHANT_ID && process.env.PAYHERE_MERCHANT_SECRET
  );
}

export function getPayHereCheckoutEndpoint(): string {
  const isSandbox = process.env.PAYHERE_SANDBOX !== "false";
  return isSandbox
    ? "https://sandbox.payhere.lk/pay/checkout"
    : "https://www.payhere.lk/pay/checkout";
}

function md5Upper(value: string): string {
  return crypto.createHash("md5").update(value).digest("hex").toUpperCase();
}

/**
 * Generates official PayHere checkout hash:
 * upper(md5(merchant_id + order_id + amountFormatted + currency + upper(md5(merchant_secret))))
 */
export function generatePayHereHash(params: {
  orderId: string;
  amount: number;
  currency: "LKR" | "USD";
}): { hash: string; formattedAmount: string } {
  const merchantId = process.env.PAYHERE_MERCHANT_ID;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;

  if (!merchantId || !merchantSecret) {
    throw new Error(
      "PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET must be configured for Sri Lanka LKR online payments."
    );
  }

  const formattedAmount = params.amount.toFixed(2);
  const hashedSecret = md5Upper(merchantSecret);
  const hash = md5Upper(
    `${merchantId}${params.orderId}${formattedAmount}${params.currency}${hashedSecret}`
  );

  return { hash, formattedAmount };
}

/**
 * Verifies server-to-server PayHere notify_url webhook signature:
 * upper(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + upper(md5(merchant_secret))))
 */
export function verifyPayHereNotification(params: {
  merchant_id: string;
  order_id: string;
  payhere_amount: string;
  payhere_currency: string;
  status_code: string;
  md5sig: string;
}): boolean {
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  if (!merchantSecret) return false;

  const hashedSecret = md5Upper(merchantSecret);
  const localSig = md5Upper(
    `${params.merchant_id}${params.order_id}${params.payhere_amount}${params.payhere_currency}${params.status_code}${hashedSecret}`
  );

  return localSig === params.md5sig.toUpperCase();
}
