import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { listOrders } from '@/lib/orderStore';
import { isRedisConfigured } from '@/lib/redis';
import { isMailerConfigured } from '@/lib/mailer';

export async function GET(req: NextRequest) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Unauthorized',
        needsSetup: Boolean(auth.needsSetup),
        setupLocked: Boolean(auth.setupLocked),
      },
      { status: 401 }
    );
  }

  const orders = await listOrders();
  return NextResponse.json({
    ok: true,
    orders,
    meta: {
      redisConfigured: isRedisConfigured(),
      mailerConfigured: isMailerConfigured(),
    },
  });
}
