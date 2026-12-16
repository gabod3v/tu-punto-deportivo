import { STANDARD_SHIPPING_CENTS, formatUSD } from "@/lib/format";

export interface CouponRecord {
  code: string;
  description: string;
  type: string; // PERCENTAGE | FREE_SHIPPING
  value: number;
  minSubtotalCents: number;
  active: boolean;
}

export interface CouponEvaluation {
  valid: boolean;
  code: string;
  description?: string;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  error?: string;
}

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function evaluateCoupon(
  coupon: CouponRecord | null,
  rawCode: string,
  subtotalCents: number
): CouponEvaluation {
  const code = normalizeCouponCode(rawCode);
  const baseShipping = subtotalCents > 0 ? STANDARD_SHIPPING_CENTS : 0;

  if (!code) {
    return {
      valid: false,
      code: "",
      discountCents: 0,
      shippingCents: baseShipping,
      totalCents: subtotalCents + baseShipping,
      error: "Ingresa un código de cupón.",
    };
  }

  if (!coupon || !coupon.active) {
    return {
      valid: false,
      code,
      discountCents: 0,
      shippingCents: baseShipping,
      totalCents: subtotalCents + baseShipping,
      error: `El cupón "${code}" no es válido o ya no está activo.`,
    };
  }

  if (coupon.type === "FREE_SHIPPING") {
    // ENVIOGRATIS requires strictly more than $100 USD (> 10000 cents)
    if (subtotalCents <= coupon.minSubtotalCents) {
      return {
        valid: false,
        code: coupon.code,
        discountCents: 0,
        shippingCents: baseShipping,
        totalCents: subtotalCents + baseShipping,
        error: `El cupón ${coupon.code} solo aplica a compras superiores a ${formatUSD(coupon.minSubtotalCents)}.`,
      };
    }

    return {
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountCents: 0,
      shippingCents: 0,
      totalCents: subtotalCents,
    };
  }

  if (coupon.type === "PERCENTAGE") {
    if (subtotalCents < coupon.minSubtotalCents) {
      return {
        valid: false,
        code: coupon.code,
        discountCents: 0,
        shippingCents: baseShipping,
        totalCents: subtotalCents + baseShipping,
        error: `El cupón ${coupon.code} requiere un monto mínimo de ${formatUSD(coupon.minSubtotalCents)}.`,
      };
    }

    const discountCents = Math.round((subtotalCents * coupon.value) / 100);
    const totalCents = Math.max(0, subtotalCents - discountCents + baseShipping);
    return {
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountCents,
      shippingCents: baseShipping,
      totalCents,
    };
  }

  return {
    valid: false,
    code,
    discountCents: 0,
    shippingCents: baseShipping,
    totalCents: subtotalCents + baseShipping,
    error: `El cupón "${code}" tiene un tipo de promoción no soportado.`,
  };
}
