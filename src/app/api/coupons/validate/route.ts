import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { evaluateCoupon, normalizeCouponCode } from "@/modules/coupons/rules";
import { z } from "zod";

const validateSchema = z.object({
  code: z.string().trim(),
  subtotalCents: z.number().int().min(0),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: "Datos inválidos para validar el cupón." },
        { status: 400 }
      );
    }

    const code = normalizeCouponCode(parsed.data.code);
    const coupon = code
      ? await prisma.coupon.findUnique({ where: { code } })
      : null;

    const result = evaluateCoupon(coupon, code, parsed.data.subtotalCents);
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch (error) {
    console.error("[api/coupons/validate POST]", error);
    return NextResponse.json(
      { valid: false, error: "Error al validar el cupón." },
      { status: 500 }
    );
  }
}
