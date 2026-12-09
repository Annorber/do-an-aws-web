'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface SeatItem {
  id: string;
  row: string;
  num: string;
  type: 'standard' | 'vip' | 'couple';
  price: number;
}

export default function SeatSelectionPage() {
  const router = useRouter();
  const params = useParams();
  const showtimeId = (params?.showtimeId as string) || 'st-1715';

  const [selectedSeats, setSelectedSeats] = useState<Map<string, SeatItem>>(
    new Map([
      ['E07', { id: 'E07', row: 'E', num: '07', type: 'standard', price: 7.5 }],
      ['E08', { id: 'E08', row: 'E', num: '08', type: 'standard', price: 7.5 }],
    ])
  );

  const [occupiedSeats] = useState<Set<string>>(
    new Set(['C05', 'C06', 'C07', 'D07', 'D08', 'G05', 'G06'])
  );

  const [countdown, setCountdown] = useState(8 * 60 + 45); // 08:45
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (seconds: number) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const toggleSeat = (id: string, row: string, num: string, type: 'standard' | 'vip' | 'couple', price: number) => {
    if (occupiedSeats.has(id)) return;

    setSelectedSeats((prev) => {
      const next = new Map(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 8) {
          alert('Maximum 8 seats per booking transaction.');
          return prev;
        }
        next.set(id, { id, row, num, type, price });
      }
      return next;
    });
  };

  const ticketsSubtotal = Array.from(selectedSeats.values()).reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = 1.5;
  const surcharge = 2.0;
  const totalPayable = ticketsSubtotal > 0 ? ticketsSubtotal + convenienceFee + surcharge : 0;

  const handleProceed = async () => {
    if (selectedSeats.size === 0) {
      alert('Vui lòng chọn ít nhất 1 ghế.');
      return;
    }

    setLoading(true);
    try {
      const seatIds = Array.from(selectedSeats.keys());
      const res = await fetch('/api/seats/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          showtimeId,
          seatIds,
        }),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem(
          'cinescale_booking',
          JSON.stringify({
            orderId: data.data.orderId,
            showtimeId,
            selectedSeats: Array.from(selectedSeats.values()),
            ticketsSubtotal,
            convenienceFee,
            surcharge,
            total: totalPayable,
          })
        );
        router.push(`/booking/${showtimeId}/concessions`);
      } else {
        alert(data.message || 'Không thể giữ ghế.');
      }
    } catch (e) {
      console.error(e);
      // Fallback local navigation
      router.push(`/booking/${showtimeId}/concessions`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4 md:px-12 py-8 bg-surface">
      {/* Stepper Header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between pb-6 gap-4">
        <div>
          <span className="text-primary font-semibold text-xs uppercase tracking-widest block">Bước 01 / 04</span>
          <h1 className="text-2xl font-bold text-on-surface">Chọn Ghế Xem Phim — Grand Hall 01</h1>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-lg border border-surface-container-high text-xs font-mono">
          <span className="material-symbols-outlined text-secondary text-[18px]">timer</span>
          <span>Thời gian giữ ghế:</span>
          <span className="text-primary font-bold text-sm">{formatCountdown(countdown)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-7xl mx-auto">
        {/* Left 8 Cols: Seat Matrix */}
        <div className="lg:col-span-8 flex flex-col bg-surface-container-lowest p-6 md:p-8 rounded-xl border border-surface-container-high shadow-2xl">
          {/* Curved IMAX Screen */}
          <div className="flex flex-col items-center w-full mb-10">
            <div className="w-4/5 max-w-lg h-10 relative flex items-center justify-center">
              <svg className="w-full h-full overflow-visible" fill="none" viewBox="0 0 400 30">
                <path d="M 10 25 Q 200 2 390 25" stroke="#bdc7d9" strokeLinecap="round" strokeOpacity="0.7" strokeWidth="3" />
                <path d="M 20 28 Q 200 8 380 28" stroke="#ffb3b6" strokeLinecap="round" strokeOpacity="0.3" strokeWidth="1" />
              </svg>
              <div className="absolute -bottom-4 w-3/4 h-6 bg-gradient-to-b from-primary/10 to-transparent blur-md pointer-events-none"></div>
            </div>
            <span className="text-xs uppercase tracking-widest text-tertiary mt-2">Màn Chiếu Cong IMAX Dual-Laser</span>
          </div>

          {/* Seat Grid */}
          <div className="w-full overflow-x-auto pb-4 flex flex-col items-center gap-2">
            {['A', 'B', 'C', 'D', 'E'].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <span className="w-4 text-xs font-semibold text-tertiary text-center">{row}</span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: 14 }, (_, i) => {
                    const num = i + 1 < 10 ? `0${i + 1}` : `${i + 1}`;
                    const id = `${row}${num}`;
                    const isOccupied = occupiedSeats.has(id);
                    const isSelected = selectedSeats.has(id);

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleSeat(id, row, num, 'standard', 7.5)}
                        disabled={isOccupied}
                        title={`Ghế ${id} ($7.50)`}
                        className={`w-6 h-6 rounded-t text-[10px] font-bold flex items-center justify-center transition-all ${
                          isOccupied
                            ? 'bg-surface-container-highest opacity-40 cursor-not-allowed text-on-surface-variant'
                            : isSelected
                            ? 'bg-primary-container text-on-primary-container shadow-md scale-105'
                            : 'bg-surface-container-high hover:bg-surface-container-highest text-transparent'
                        }`}
                      >
                        {isOccupied ? '✕' : isSelected ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
                <span className="w-4 text-xs font-semibold text-tertiary text-center">{row}</span>
              </div>
            ))}

            {/* VIP Zone Label */}
            <div className="w-full flex items-center justify-center my-2">
              <span className="text-[11px] text-secondary uppercase tracking-widest bg-surface-container-low px-3 py-0.5 rounded border border-secondary/20">
                Khu Ghế VIP Prime Recliner ($10.50)
              </span>
            </div>

            {['F', 'G'].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <span className="w-4 text-xs font-semibold text-secondary text-center">{row}</span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: 14 }, (_, i) => {
                    const num = i + 1 < 10 ? `0${i + 1}` : `${i + 1}`;
                    const id = `${row}${num}`;
                    const isOccupied = occupiedSeats.has(id);
                    const isSelected = selectedSeats.has(id);

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleSeat(id, row, num, 'vip', 10.5)}
                        disabled={isOccupied}
                        title={`Ghế VIP ${id} ($10.50)`}
                        className={`w-6 h-6 rounded-t text-[10px] font-bold flex items-center justify-center transition-all ${
                          isOccupied
                            ? 'bg-surface-container-highest opacity-40 cursor-not-allowed text-on-surface-variant'
                            : isSelected
                            ? 'bg-secondary text-on-secondary shadow-md scale-105'
                            : 'bg-secondary-container/20 text-secondary hover:bg-secondary-container/40'
                        }`}
                      >
                        {isOccupied ? '✕' : isSelected ? '★' : ''}
                      </button>
                    );
                  })}
                </div>
                <span className="w-4 text-xs font-semibold text-secondary text-center">{row}</span>
              </div>
            ))}

            {/* Couple Suites Row H */}
            <div className="w-full flex items-center justify-center my-2">
              <span className="text-[11px] text-primary uppercase tracking-widest bg-surface-container-low px-3 py-0.5 rounded border border-primary/20">
                Khu Ghế Đôi Sweetbox Couple Suite ($18.00)
              </span>
            </div>

            <div className="flex items-center gap-4">
              {[1, 2, 3, 4].map((i) => {
                const id = `CP${i}`;
                const isSelected = selectedSeats.has(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSeat(id, 'H', `0${i}`, 'couple', 18.0)}
                    className={`w-14 h-7 rounded-t text-xs font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-primary-container text-on-primary-container shadow-md'
                        : 'bg-surface-container-high border border-primary/30 text-primary hover:bg-primary/20'
                    }`}
                  >
                    {isSelected ? '✓ CP' + i : 'CP0' + i}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seat Legends */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 border-t border-surface-container-high text-xs">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-t bg-surface-container-high"></span>
              <span className="text-tertiary">Standard ($7.50)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-t bg-secondary-container/40 border border-secondary"></span>
              <span className="text-secondary font-medium">VIP Recliner ($10.50)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-4 rounded-t border border-primary/40 bg-surface-container"></span>
              <span className="text-primary font-medium">Couple Suite ($18.00)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-t bg-primary-container text-on-primary-container text-[10px] font-bold flex items-center justify-center">✓</span>
              <span className="text-on-surface font-semibold">Đang Chọn</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-t bg-surface-container-highest opacity-40 text-on-surface-variant text-[10px] flex items-center justify-center">✕</span>
              <span className="text-tertiary">Đã Có Người Đặt</span>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Order Summary Sidebar */}
        <div className="lg:col-span-4 sticky top-24 flex flex-col gap-4">
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container-high">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">confirmation_number</span>
                <h2 className="font-bold text-base text-on-surface">Thông Tin Đặt Vé</h2>
              </div>
              <span className="text-xs uppercase bg-surface-container-high text-tertiary px-2 py-0.5 rounded font-mono">
                IMAX 4K
              </span>
            </div>

            {/* Movie Info */}
            <div className="flex flex-col gap-1">
              <span className="font-bold text-lg text-on-surface">Dune: Hành Tinh Cát - Phần 2</span>
              <span className="text-xs text-secondary font-mono">Grand Hall 01 • Suất 17:15 (Thu, Oct 22)</span>
            </div>

            {/* Selected Seats Chips */}
            <div className="flex flex-col gap-2 pt-2 border-t border-surface-container-high">
              <div className="flex items-center justify-between text-xs text-tertiary">
                <span>Ghế đã chọn ({selectedSeats.size} ghế):</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(selectedSeats.values()).map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 rounded bg-surface-container text-xs font-mono font-bold text-on-surface border border-surface-container-high flex items-center gap-1.5"
                  >
                    <span>{s.id}</span>
                    <span className="text-tertiary text-[10px] font-normal">${s.price.toFixed(2)}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="flex flex-col gap-1.5 pt-3 border-t border-surface-container-high text-xs text-tertiary">
              <div className="flex justify-between">
                <span>Tiền vé:</span>
                <span className="text-on-surface font-mono font-medium">${ticketsSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phụ thu IMAX Laser:</span>
                <span className="text-on-surface font-mono font-medium">${surcharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phí tiện ích trực tuyến:</span>
                <span className="text-on-surface font-mono font-medium">${convenienceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-surface-container-high text-base font-bold text-on-surface">
                <span>Tổng Tạm Tính:</span>
                <span className="text-primary font-mono text-xl">${totalPayable.toFixed(2)}</span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={handleProceed}
              disabled={loading || selectedSeats.size === 0}
              className="w-full py-3 rounded-lg bg-primary-container text-on-primary-container font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary-container/90 transition-all shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-lg">◌</span>
                  <span>Đang khóa ghế...</span>
                </>
              ) : (
                <>
                  <span>Tiếp Tục Chọn Bắp Nước</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
