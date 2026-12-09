import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Principle #2: Concurrency Control & Race Condition Prevention
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { showtimeId, seatIds, customerName, customerEmail } = body;

    if (!showtimeId || !Array.isArray(seatIds) || seatIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid showtime or seat selection' },
        { status: 400 }
      );
    }

    const holdDurationMinutes = 5;
    const lockedUntil = new Date(Date.now() + holdDurationMinutes * 60 * 1000);
    const orderId = 'CS-' + Math.floor(100000 + Math.random() * 900000);

    // Run atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check if any seat is already booked or currently held
      const conflictingSeats = await tx.bookingSeat.findMany({
        where: {
          showtimeId,
          seatId: { in: seatIds },
          OR: [
            { status: 'BOOKED' },
            {
              status: 'HOLDING',
              lockedUntil: { gt: new Date() },
            },
          ],
        },
      });

      if (conflictingSeats.length > 0) {
        const taken = conflictingSeats.map((s) => s.seatId).join(', ');
        throw new Error(`SEATS_UNAVAILABLE:${taken}`);
      }

      // Clean expired holds for these seats if any exist
      await tx.bookingSeat.deleteMany({
        where: {
          showtimeId,
          seatId: { in: seatIds },
          status: 'HOLDING',
          lockedUntil: { lte: new Date() },
        },
      });

      // Fetch seat pricing
      const seats = await tx.seat.findMany({
        where: { id: { in: seatIds } },
      });

      const ticketsTotal = seats.reduce((sum, s) => sum + s.price, 0);

      // 2. Create pending booking
      const booking = await tx.booking.create({
        data: {
          orderId,
          showtimeId,
          customerName: customerName || 'Guest User',
          customerEmail: customerEmail || 'guest@example.com',
          customerPhone: '',
          ticketsTotal,
          totalAmount: ticketsTotal,
          status: 'PENDING',
          expiresAt: lockedUntil,
        },
      });

      // 3. Insert holding records (protected by unique constraint @@unique([showtimeId, seatId]))
      for (const seat of seats) {
        await tx.bookingSeat.create({
          data: {
            bookingId: booking.id,
            showtimeId,
            seatId: seat.id,
            status: 'HOLDING',
            price: seat.price,
            lockedUntil,
          },
        });
      }

      return { booking, lockedUntil, orderId };
    });

    return NextResponse.json({
      success: true,
      message: 'Seats held successfully for 5 minutes',
      data: {
        orderId: result.orderId,
        bookingId: result.booking.id,
        lockedUntil: result.lockedUntil,
      },
    });
  } catch (error: any) {
    if (error.message && error.message.startsWith('SEATS_UNAVAILABLE:')) {
      const seats = error.message.split(':')[1];
      return NextResponse.json(
        {
          success: false,
          message: `Ghế [${seats}] vừa có người khác giữ chỗ. Vui lòng chọn ghế khác.`,
        },
        { status: 409 }
      );
    }

    console.error('Seat hold error:', error);
    return NextResponse.json(
      { success: false, message: 'Could not hold seats due to conflict or error' },
      { status: 500 }
    );
  }
}
