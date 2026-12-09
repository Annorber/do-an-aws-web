import { NextResponse } from 'next/server';

// Health Check Endpoint for AWS Application Load Balancer (ALB) Target Group
export async function GET() {
  return new NextResponse('healthy\n', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store',
    },
  });
}
