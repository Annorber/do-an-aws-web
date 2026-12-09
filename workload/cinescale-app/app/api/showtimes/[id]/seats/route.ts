import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const showtimeId = params.id;

    const showtime = await prisma.showtime.findUnique({
      where: { id: showtimeId },
      include: {
        movie: true,
        hall: {
          include: {
            seats: {
              orderBy: [{ row: 'asc' }, { num: 'asc' }],
            },
          },
        },
        bookedSeats: {
          where: {
            OR: [
              { status: 'BOOKED' },
              {
                status: 'HOLDING',
                lockedUntil: { gt: new Date() },
              },
            ],
          },
        },
      },
    });

    if (!showtime) {
      return NextResponse.json(
        { success: false, message: 'Showtime not found' },
        { status: 404 }
      );
    }

    const occupiedSeatIds = new Set(showtime.bookedSeats.map((b) => b.seatId));

    const seatsWithStatus = showtime.hall.seats.map((seat) => ({
      ...seat,
      status: occupiedSeatIds.has(seat.id) ? 'occupied' : 'available',
    }));

    return NextResponse.json({
      success: true,
      data: {
        showtime: {
          id: showtime.id,
          date: showtime.date,
          time: showtime.time,
          surcharge: showtime.surcharge,
          movie: showtime.movie,
          hall: {
            id: showtime.hall.id,
            name: showtime.hall.name,
            format: showtime.hall.format,
          },
        },
        seats: seatsWithStatus,
      },
    });
  } catch (error) {
    console.error('Error fetching seats:', error);
    return NextResponse.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
