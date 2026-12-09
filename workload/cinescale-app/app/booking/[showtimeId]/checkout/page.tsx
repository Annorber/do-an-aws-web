'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const showtimeId = (params?.showtimeId as string) || 'st-1715';

  const [orderData, setOrderData] = useState<any>({
    orderId: 'CS-' + Math.floor(100000 + Math.random() * 900000),
    ticketsSubtotal: 21.0,
    fnbTotal: 14.5,
    surcharge: 2.0,
    convenienceFee: 1.5,
    grandTotal: 34.0,
    concessions: [{ name: 'IMAX Epic Duo Combo', qty: 1, price: 14.5 }],
  });

  const [name, setName] = useState('Alexander Vance');
  const [email, setEmail] = useState('alex.vance@cinema.corp');
  const [phone, setPhone] = useState('0908 112 490');
  const [promoCode, setPromoCode] = useState('CINEFIRST');
  const [discount, setDiscount] = useState(5.0);
  const [paymentChoice, setPaymentChoice] = useState<'card' | 'momo' | 'apple_pay'>('card');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cinescale_order');
      if (saved) {
        setOrderData(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const ticketsSubtotal = orderData.ticketsSubtotal || 21.0;
  const fnbTotal = orderData.fnbTotal || 0;
  const surcharge = orderData.surcharge || 2.0;
  const fee = orderData.convenienceFee || 1.5;
  const totalPayable = Math.max(0, ticketsSubtotal + fnbTotal + surcharge + fee - discount);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'CINEFIRST' || code === 'VIPCINE' || code === 'DUNE50') {
      setDiscount(5.0);
      alert(`✓ Mã ưu đãi [${code}] áp dụng thành công: Giảm -$5.00!`);
    } else {
      alert('Mã không hợp lệ. Hãy thử: CINEFIRST hoặc VIPCINE');
    }
  };

  const handlePayConfirm = async () => {
    if (!name || !email) {
      alert('Vui lòng điền đầy đủ họ tên và email nhận vé.');
      return;
    }

    setProcessing(true);
    const orderId = orderData.orderId || 'CS-' + Math.floor(100000 + Math.random() * 900000);

    try {
      const res = await fetch('/api/bookings/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          concessions: orderData.concessions || [],
          promoCode,
          paymentMethod: paymentChoice.toUpperCase(),
        }),
      });

      const data = await res.json();
      const finalBooking = {
        orderId,
        recipient: { name, email, phone },
        movie: 'Dune: Hành Tinh Cát - Phần 2',
        showtime: 'Thu, Oct 22 • 17:15',
        hall: 'Grand Hall 01 (IMAX Laser)',
        seats: 'Row E • E07, E08',
        totalPaid: totalPayable.toFixed(2),
        concessions: orderData.concessions || [],
      };

      localStorage.setItem('cinescale_confirmed', JSON.stringify(finalBooking));
      router.push(`/booking/${orderId}/confirmation`);
    } catch (e) {
      console.error(e);
      // Fallback
      router.push(`/booking/${orderId}/confirmation`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="w-full flex flex-col bg-surface min-h-[calc(100vh-80px)]">
      {/* Stepper Header */}
      <div className="w-full bg-surface-container-lowest border-b border-surface-container-high py-4 px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="text-tertiary">1. Lịch chiếu</span>
            <span className="text-surface-variant">›</span>
            <span className="text-tertiary">2. Chọn ghế</span>
            <span className="text-surface-variant">›</span>
            <span className="text-tertiary">3. Bắp nước</span>
            <span className="text-surface-variant">›</span>
            <span className="text-primary font-bold bg-primary-container/20 px-2 py-0.5 rounded">
              4. Thanh Toán & Xác Nhận
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-secondary font-mono">
            <span className="material-symbols-outlined text-[16px]">lock</span>
            <span>256-Bit SSL Secured</span>
          </div>
        </div>
      </div>

      <div className="w-full px-4 md:px-12 py-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Recipient Form & Payment */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Section 1: Customer Details */}
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-2 border-b border-surface-container-high">
              <span className="material-symbols-outlined text-primary text-[20px]">badge</span>
              <h2 className="font-bold text-base text-on-surface">Thông Tin Người Nhận Vé</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-tertiary font-semibold uppercase">Họ và tên (CMND/CCCD)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-surface-container-lowest border border-surface-container-high rounded-lg p-2.5 text-on-surface focus:outline-none focus:border-primary"
                  placeholder="Alexander Vance"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-tertiary font-semibold uppercase">Email (Nhận vé điện tử QR)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-surface-container-lowest border border-surface-container-high rounded-lg p-2.5 text-on-surface focus:outline-none focus:border-primary"
                  placeholder="alex.vance@cinema.corp"
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-tertiary font-semibold uppercase">Số điện thoại (Nhận SMS vào cổng)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-surface-container-lowest border border-surface-container-high rounded-lg p-2.5 text-on-surface focus:outline-none focus:border-primary font-mono"
                  placeholder="0908 112 490"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Voucher & Privilege */}
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-2 border-b border-surface-container-high">
              <span className="material-symbols-outlined text-secondary text-[20px]">loyalty</span>
              <h2 className="font-bold text-base text-on-surface">Mã Giảm Giá & Ưu Đãi CineClub</h2>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Nhập mã: CINEFIRST, VIPCINE, DUNE50"
                className="flex-1 bg-surface-container-lowest border border-surface-container-high rounded-lg p-2.5 text-xs text-on-surface uppercase font-mono tracking-wider focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="px-5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold text-xs transition-colors"
              >
                Áp Dụng
              </button>
            </div>

            {discount > 0 && (
              <div className="flex items-center gap-2 text-secondary text-xs font-mono bg-secondary-container/10 p-2.5 rounded-lg border border-secondary/30">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Ưu đãi VIP CINEFIRST: Giảm -$5.00 trực tiếp vào hóa đơn!</span>
              </div>
            )}
          </div>

          {/* Section 3: Payment Method */}
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-2 border-b border-surface-container-high">
              <span className="material-symbols-outlined text-primary text-[20px]">account_balance_wallet</span>
              <h2 className="font-bold text-base text-on-surface">Phương Thức Thanh Toán</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div
                onClick={() => setPaymentChoice('card')}
                className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-2 transition-all ${
                  paymentChoice === 'card'
                    ? 'border-primary bg-primary-container/10'
                    : 'border-surface-container-high bg-surface-container-lowest'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-primary text-2xl">credit_card</span>
                  <input type="radio" checked={paymentChoice === 'card'} readOnly className="accent-primary" />
                </div>
                <span className="font-bold text-on-surface">Thẻ Quốc Tế / Nội Địa</span>
                <span className="text-[11px] text-tertiary">Visa, Mastercard, JCB, Napas</span>
              </div>

              <div
                onClick={() => setPaymentChoice('momo')}
                className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-2 transition-all ${
                  paymentChoice === 'momo'
                    ? 'border-primary bg-primary-container/10'
                    : 'border-surface-container-high bg-surface-container-lowest'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-secondary text-2xl">qr_code_2</span>
                  <input type="radio" checked={paymentChoice === 'momo'} readOnly className="accent-primary" />
                </div>
                <span className="font-bold text-on-surface">Ví MoMo / VietQR</span>
                <span className="text-[11px] text-tertiary">Quét mã QR thanh toán tức thì</span>
              </div>

              <div
                onClick={() => setPaymentChoice('apple_pay')}
                className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-2 transition-all ${
                  paymentChoice === 'apple_pay'
                    ? 'border-primary bg-primary-container/10'
                    : 'border-surface-container-high bg-surface-container-lowest'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-tertiary text-2xl">wallet</span>
                  <input type="radio" checked={paymentChoice === 'apple_pay'} readOnly className="accent-primary" />
                </div>
                <span className="font-bold text-on-surface">Apple Pay / Google Pay</span>
                <span className="text-[11px] text-tertiary">Chạm 1 lần với FaceID / TouchID</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Sticky Summary */}
        <div className="lg:col-span-5 sticky top-28 flex flex-col gap-4">
          <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-3 pb-3 border-b border-surface-container-high">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWv-jOnuAXkTIAfimkbPAwh6hqwYQIsyYCIDqMlFH4cyBN4buvoms4Qnikb2DeDTRltX4Bb2Fm8IBbDjdXrK9UK3_TwgXINFSLQ7bkx0CycNCyFekFPLjvtJ1o9NwPT8E7DZYqHwie-2p521uC3uWbYjT3hmKeTJMJBnlZPqKm9-5fh6VWNQCRCoQAVsw0WIN_6UGf1nb6yrLYMZQ66D3Je-vtXbp1IFY3Ua1sNuyrgHlYSozRIRIt"
                alt="Poster"
                className="w-14 h-20 rounded object-cover shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-base text-on-surface truncate">Dune: Hành Tinh Cát - Phần 2</span>
                <span className="text-xs text-secondary font-mono">Grand Hall 01 • IMAX Laser</span>
                <span className="text-[11px] text-tertiary mt-1">Thu, Oct 22 • 17:15 - 19:41</span>
              </div>
            </div>

            <div className="p-3 bg-surface-container rounded-lg flex items-center justify-between text-xs">
              <span className="text-tertiary">Ghế đã giữ:</span>
              <span className="font-bold font-mono text-on-surface">Row E • E07, E08 (VIP)</span>
            </div>

            {/* Cost Breakdown */}
            <div className="flex flex-col gap-1.5 text-xs text-tertiary border-t border-surface-container-high pt-3">
              <div className="flex justify-between">
                <span>Vé xem phim (2 vé):</span>
                <span className="font-mono text-on-surface font-medium">${ticketsSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Bắp nước & Combos:</span>
                <span className="font-mono text-on-surface font-medium">${fnbTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phụ thu phòng chiếu IMAX:</span>
                <span className="font-mono text-on-surface font-medium">${surcharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phí dịch vụ trực tuyến:</span>
                <span className="font-mono text-on-surface font-medium">${fee.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-secondary font-semibold">
                  <span>Mã giảm giá (CINEFIRST):</span>
                  <span className="font-mono">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-3 border-t border-surface-container-high text-lg font-bold text-on-surface">
                <span>Tổng Tiền Phải Trả:</span>
                <span className="text-primary font-mono text-2xl">${totalPayable.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit Payment CTA */}
            <button
              type="button"
              onClick={handlePayConfirm}
              disabled={processing}
              className="w-full py-3.5 rounded-lg bg-primary-container text-on-primary-container font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-container/90 transition-all shadow-lg active:scale-[0.99] disabled:opacity-60"
            >
              {processing ? (
                <>
                  <span className="animate-spin text-lg">◌</span>
                  <span>Đang Xác Thực Giao Dịch 256-Bit SSL...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                  <span>Thanh Toán ${totalPayable.toFixed(2)} & Xác Nhận Vé</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
