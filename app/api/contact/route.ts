import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAllProducts } from '@/lib/catalog';
import { calculateShipping, isValidUsZip, normalizeUsZip } from '@/lib/shipping';
import { SITE } from '@/lib/site';
import { generateOrderNumber, paymentMethodParts } from '@/lib/order';
import { saveOrder, type OrderItemRecord, type OrderRecord } from '@/lib/orderStore';
import { generateEnquiryId, saveEnquiry, type EnquiryRecord } from '@/lib/enquiryStore';
import { getDestinationEmail, sendMail } from '@/lib/mailer';
import {
  customerOrderConfirmationEmail,
  shopEnquiryNotificationEmail,
  shopNewOrderEmail,
} from '@/lib/emailTemplates';
import { waOrderLink } from '@/lib/whatsapp';

const OrderPayloadSchema = z.object({
  formName: z.literal('order'),
  channel: z.enum(['email', 'whatsapp']).default('email'),
  honeypot: z.string().max(0).optional(),
  customer: z.object({
    name: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email address is required').max(160),
    phone: z.string().trim().min(7, 'Phone number is required').max(40),
    address: z.string().trim().min(4, 'Street address is required').max(200),
    city: z.string().trim().min(2, 'City is required').max(100),
    state: z.string().trim().min(2, 'State is required').max(40),
    zip: z.string().trim().min(5, 'Valid 5-digit US ZIP code is required').max(10),
    notes: z.string().trim().max(800).optional(),
  }),
  paymentMethod: z.string().trim().min(2).max(50),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1, 'Cart is empty'),
});

const EnquiryPayloadSchema = z.object({
  formName: z.enum(['contact', 'wholesale']),
  honeypot: z.string().max(0).optional(),
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required').max(160),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(120).optional(),
  subject: z.string().trim().min(2, 'Subject is required').max(160),
  message: z.string().trim().min(8, 'Please enter a short message').max(3000),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();

    // Silent drop on honeypot bots
    if (raw && typeof raw.honeypot === 'string' && raw.honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (raw?.formName === 'order') {
      const parsed = OrderPayloadSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: parsed.error.issues[0]?.message || 'Invalid order details.' },
          { status: 400 }
        );
      }

      const data = parsed.data;
      const zip = normalizeUsZip(data.customer.zip);
      if (!isValidUsZip(zip)) {
        return NextResponse.json(
          { ok: false, error: 'Please enter a valid 5-digit US ZIP code for shipping calculation.' },
          { status: 400 }
        );
      }

      const method = paymentMethodParts(data.paymentMethod);
      if (!method.available) {
        return NextResponse.json(
          {
            ok: false,
            error: `${method.label} is currently under maintenance. Please choose another payment method.`,
          },
          { status: 400 }
        );
      }

      // Compute prices strictly on the server from authoritative catalog
      // (maxOrder check runs after subtotal is computed below)
      const verifiedItems: OrderItemRecord[] = [];
      let subtotal = 0;

      for (const reqItem of data.items) {
        const product = getAllProducts().find((p) => p.id === reqItem.productId);
        if (!product || product.displayPriceUsd === null) {
          return NextResponse.json(
            { ok: false, error: `Product not found or not yet priced: ${reqItem.productId}` },
            { status: 400 }
          );
        }
        const lineTotal = product.displayPriceUsd * reqItem.quantity;
        subtotal += lineTotal;
        verifiedItems.push({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          quantity: reqItem.quantity,
          unitPrice: product.displayPriceUsd,
          lineTotal,
        });
      }

      if (subtotal < SITE.orderRules.minOrder) {
        return NextResponse.json(
          {
            ok: false,
            error: `Minimum order value is $${SITE.orderRules.minOrder}.`,
          },
          { status: 400 }
        );
      }

      if (method.maxOrder !== undefined && subtotal >= method.maxOrder) {
        return NextResponse.json(
          {
            ok: false,
            error: `${method.label} is only available for orders under $${method.maxOrder}. Please choose another payment method.`,
          },
          { status: 400 }
        );
      }

      const shippingQuote = calculateShipping(
        verifiedItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        zip
      );

      const discount =
        method.id === 'crypto'
          ? Math.round(subtotal * (SITE.orderRules.cryptoDiscountPercent / 100))
          : 0;

      const total = Math.max(0, subtotal - discount + shippingQuote.totalShipping);
      const now = new Date().toISOString();

      const order: OrderRecord = {
        id: generateOrderNumber(),
        createdAt: now,
        updatedAt: now,
        status: 'new',
        channel: data.channel,
        customer: {
          ...data.customer,
          zip,
        },
        paymentMethod: method.id,
        items: verifiedItems,
        subtotal,
        discount,
        shipping: shippingQuote.totalShipping,
        shippingCarrier: `${shippingQuote.carrierSummary} (Zone ${shippingQuote.zone} · ${shippingQuote.regionLabel})`,
        total,
      };

      await saveOrder(order);

      // Unconditionally send BOTH shop alert AND customer confirmation email (for Email AND WhatsApp orders)
      const shopEmailPayload = shopNewOrderEmail(order);
      const customerEmailPayload = customerOrderConfirmationEmail(order);

      const [shopMailRes, customerMailRes] = await Promise.all([
        sendMail({
          to: getDestinationEmail('order'),
          replyTo: order.customer.email,
          ...shopEmailPayload,
        }),
        sendMail({
          to: order.customer.email,
          replyTo: getDestinationEmail('order'),
          ...customerEmailPayload,
        }),
      ]);

      const fullAddress = `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`;
      const itemsSummary = order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ');
      const waUrl = waOrderLink({
        orderId: order.id,
        customerName: order.customer.name,
        itemsSummary,
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        total: order.total,
        zip: order.customer.zip,
        paymentMethod: order.paymentMethod,
        address: fullAddress,
      });

      return NextResponse.json({
        ok: true,
        orderId: order.id,
        channel: order.channel,
        total: order.total,
        shipping: order.shipping,
        discount: order.discount,
        customerEmailSent: customerMailRes.sent,
        shopEmailSent: shopMailRes.sent,
        waUrl,
      });
    }

    // Contact or Wholesale enquiry
    const parsedEnq = EnquiryPayloadSchema.safeParse(raw);
    if (!parsedEnq.success) {
      return NextResponse.json(
        { ok: false, error: parsedEnq.error.issues[0]?.message || 'Invalid enquiry submission.' },
        { status: 400 }
      );
    }

    const d = parsedEnq.data;
    const now = new Date().toISOString();
    const enquiry: EnquiryRecord = {
      id: generateEnquiryId(d.formName),
      createdAt: now,
      updatedAt: now,
      type: d.formName,
      status: 'new',
      name: d.name,
      email: d.email,
      phone: d.phone,
      company: d.company,
      subject: d.subject,
      message: d.message,
      replies: [],
    };

    await saveEnquiry(enquiry);

    const shopPayload = shopEnquiryNotificationEmail(enquiry);
    const mailRes = await sendMail({
      to: getDestinationEmail(d.formName),
      replyTo: enquiry.email,
      ...shopPayload,
    });

    return NextResponse.json({
      ok: true,
      enquiryId: enquiry.id,
      emailSent: mailRes.sent,
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to submit request right now. Please try again or contact us via WhatsApp.' },
      { status: 500 }
    );
  }
}
