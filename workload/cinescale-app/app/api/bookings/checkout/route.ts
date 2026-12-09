import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      orderId,
      customerName,
      customerEmail,
      customerPhone,
      concessions = [],
      promoCode,
      paymentMethod = 'CARD',
    } = body;

    if (!orderId || !customerName || !customerEmail) {
      return NextResponse.json(
        { success: false, message: 'Missing required customer details' },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { orderId },
      include: {
        seats: true,
        showtime: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: 'Reservation not found or expired' },
        { status: 404 }
      );
    }

    // Calculate F&B total
    let fnbTotal = 0;
    const concessionRecords = [];
    for (const item of concessions) {
      if (item.qty > 0) {
        fnbTotal += item.price * item.qty;
        concessionRecords.push({
          bookingId: booking.id,
          itemId: item.id || 'fnb-item',
          name: item.name,
          qty: item.qty,
          price: item.price,
        });
      }
    }

    // Calculate discount
    let discount = 0;
    const validCodes = ['CINEFIRST', 'VIPCINE', 'DUNE50'];
    if (promoCode && validCodes.includes(promoCode.trim().toUpperCase())) {
      discount = 5.0;
    }

    const surcharge = booking.showtime.surcharge || 2.0;
    const fee = 1.5;
    const grandTotal = Math.max(0, booking.ticketsTotal + fnbTotal + surcharge + fee - discount);

    // Run transaction to confirm booking and lock seats as BOOKED
    const updated = await prisma.$transaction(async (tx) => {
      // 1. Add concessions
      if (concessionRecords.length > 0) {
        await tx.bookingConcession.createMany({
          data: concessionRecords,
        });
      }

      // 2. Mark seats as permanently BOOKED
      await tx.bookingSeat.updateMany({
        where: { bookingId: booking.id },
        data: {
          status: 'BOOKED',
          lockedUntil: null,
        },
      });

      // 3. Confirm booking
      return await tx.booking.update({
        where: { id: booking.id },
        data: {
          customerName,
          customerEmail,
          customerPhone: customerPhone || '',
          fnbTotal,
          discount,
          totalAmount: grandTotal,
          status: 'CONFIRMED',
          paymentMethod,
        },
        include: {
          showtime: {
            include: {
              movie: true,
              hall: true,
            },
          },
          seats: true,
          concessions: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: 'Booking confirmed successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, message: 'Payment processing error' },
      { status: 500 }
    );
  }
}
