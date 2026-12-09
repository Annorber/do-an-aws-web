'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function ConfirmationPage() {
  const params = useParams();
  const orderId = (params?.showtimeId as string) || (params?.orderId as string) || 'CS-892401';

  const [booking, setBooking] = useState<any>({
    orderId,
    recipient: { name: 'Alexander Vance', email: 'alex.vance@cinema.corp', phone: '0908 112 490' },
    movie: 'Dune: Hành Tinh Cát - Phần 2',
    showtime: 'Thu, Oct 22, 2026 • 17:15',
    hall: 'Grand Hall 01 - IMAX Laser 4K',
    seats: 'Row E • E07, E08',
    totalPaid: '34.00',
    concessions: [{ name: 'IMAX Epic Duo Combo', qty: 1 }],
  });

  const [copied, setCopied] = useState(false);
  const [shareEmail, setShareEmail] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cinescale_confirmed');
      if (saved) {
        setBooking(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWallet = (type: string) => {
    alert(`🎟️ Vé điện tử #${orderId} đã được thêm vào ${type} thành công!`);
  };

  const handleShare = () => {
    if (shareEmail) {
      alert(`✉️ Vé xem phim đã được gửi đến: ${shareEmail}`);
      setShareEmail('');
    } else {
      alert('Vui lòng nhập email hoặc số điện thoại người nhận.');
    }
  };

  return (
    <div className="w-full flex flex-col bg-surface py-8 px-4 md:px-12">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 w-full">
        {/* Success Status Banner */}
        <section className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-surface-container-low border border-surface-container-high rounded-xl shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-on-surface">Đặt Vé & Thanh Toán Thành Công!</h1>
                <span className="px-2 py-0.5 rounded bg-surface-container-high text-xs font-mono font-bold text-secondary">
                  #{orderId}
                </span>
              </div>
              <p className="text-xs text-tertiary mt-0.5">
                Mã QR và hóa đơn PDF đã được gửi đến: <strong className="text-on-surface">{booking.recipient?.email}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-col md:items-end">
            <span className="text-[11px] text-tertiary uppercase tracking-wider">Tổng tiền thanh toán</span>
            <span className="text-2xl font-bold font-mono text-primary">${booking.totalPaid || '34.00'}</span>
          </div>
        </section>

        {/* Digital Boarding Pass Ticket */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Authentic Perforated Ticket Pass */}
          <div className="lg:col-span-7 flex flex-col bg-surface-container-low border border-surface-container-high rounded-2xl overflow-hidden shadow-2xl relative">
            {/* Top Ticket Header */}
            <div className="p-6 bg-surface-container-high/40 flex items-center justify-between border-b border-surface-container-high">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">theaters</span>
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface">CineScale Digital Boarding Pass</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-highest text-xs font-mono text-tertiary hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">content_copy</span>
                <span>{copied ? 'Đã chép' : 'Sao chép mã'}</span>
              </button>
            </div>

            {/* Film & Showtime Details */}
            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-secondary font-semibold uppercase">Grand Hall 01 • IMAX Laser 4K</span>
                <h2 className="text-2xl font-extrabold text-on-surface">{booking.movie}</h2>
                <span className="text-xs text-tertiary font-mono">{booking.showtime}</span>
              </div>

              {/* Seat Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-surface-container rounded-xl">
                <div>
                  <span className="text-[11px] text-tertiary uppercase block">Vị trí ghế ngồi:</span>
                  <span className="text-lg font-bold font-mono text-primary">{booking.seats}</span>
                </div>
                <div>
                  <span className="text-[11px] text-tertiary uppercase block">Hạng phòng:</span>
                  <span className="text-sm font-semibold text-secondary">VIP Prime Recliner</span>
                </div>
              </div>
            </div>

            {/* Perforation Divider with Circular Notches */}
            <div className="relative w-full h-6 flex items-center justify-between overflow-hidden">
              <div className="w-6 h-6 rounded-full bg-surface -ml-3"></div>
              <div className="flex-1 border-t-2 border-dashed border-surface-container-highest"></div>
              <div className="w-6 h-6 rounded-full bg-surface -mr-3"></div>
            </div>

            {/* Admission Barcode & QR Code */}
            <div className="p-6 bg-surface-container-lowest flex items-center justify-between gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-[11px] text-tertiary uppercase tracking-wider font-semibold">Mã Barcode Quét Vào Cổng</span>
                {/* SVG Barcode */}
                <div className="flex items-center h-12 gap-[3px]">
                  {Array.from({ length: 32 }, (_, i) => (
                    <div
                      key={i}
                      className={`h-full ${
                        i % 3 === 0 ? 'w-1 bg-on-surface' : i % 2 === 0 ? 'w-0.5 bg-on-surface/80' : 'w-1.5 bg-on-surface'
                      }`}
                    ></div>
                  ))}
                </div>
                <span className="font-mono text-xs text-tertiary tracking-widest">{orderId}-IMAX-GATE</span>
              </div>

              {/* Geometric QR Code Representation */}
              <div className="w-24 h-24 p-2 bg-white rounded-lg flex items-center justify-center shrink-0 shadow-md">
                <svg className="w-full h-full text-black" viewBox="0 0 100 100" fill="currentColor">
                  {/* Position detection patterns */}
                  <rect x="5" y="5" width="28" height="28" fill="black" />
                  <rect x="9" y="9" width="20" height="20" fill="white" />
                  <rect x="13" y="13" width="12" height="12" fill="black" />

                  <rect x="67" y="5" width="28" height="28" fill="black" />
                  <rect x="71" y="9" width="20" height="20" fill="white" />
                  <rect x="75" y="13" width="12" height="12" fill="black" />

                  <rect x="5" y="67" width="28" height="28" fill="black" />
                  <rect x="9" y="71" width="20" height="20" fill="white" />
                  <rect x="13" y="75" width="12" height="12" fill="black" />

                  {/* Mock matrix dots */}
                  <rect x="40" y="10" width="8" height="8" />
                  <rect x="52" y="18" width="8" height="8" />
                  <rect x="40" y="30" width="8" height="8" />
                  <rect x="48" y="45" width="12" height="12" />
                  <rect x="70" y="45" width="8" height="8" />
                  <rect x="40" y="70" width="8" height="8" />
                  <rect x="55" y="75" width="8" height="8" />
                  <rect x="75" y="70" width="8" height="8" />
                </svg>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-3 gap-2 p-4 bg-surface-container-high/40 border-t border-surface-container-high text-xs">
              <button
                type="button"
                onClick={() => handleWallet('Apple Wallet')}
                className="py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-1.5 text-on-surface font-semibold"
              >
                <span className="material-symbols-outlined text-[16px]">wallet</span>
                <span>Apple Wallet</span>
              </button>
              <button
                type="button"
                onClick={() => handleWallet('Google Wallet')}
                className="py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-1.5 text-on-surface font-semibold"
              >
                <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
                <span>Google Wallet</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary-container/90 transition-colors flex items-center justify-center gap-1.5 font-semibold"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>In Vé PDF</span>
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Logistics & Companion Share */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* F&B Pickup Notice */}
            <div className="p-6 bg-surface-container-low border border-surface-container-high rounded-xl shadow-xl flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">fastfood</span>
                <h3 className="font-bold text-base text-on-surface">Nhận Bắp Nước Tại Quầy FastLane B</h3>
              </div>
              <p className="text-xs text-tertiary leading-relaxed">
                Đơn bắp nước của bạn: <strong>1x IMAX Epic Duo Combo</strong>. Vui lòng đưa mã vé này tại quầy ưu tiên FastLane B tầng 5 trước giờ chiếu 10 phút để nhận phần nóng sốt.
              </p>
            </div>

            {/* Companion Share */}
            <div className="p-6 bg-surface-container-low border border-surface-container-high rounded-xl shadow-xl flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">share</span>
                <h3 className="font-bold text-base text-on-surface">Chia Sẻ Vé Cho Bạn Đi Cùng</h3>
              </div>
              <p className="text-xs text-tertiary leading-relaxed">
                Nhập email hoặc số điện thoại người đi cùng để gửi bản sao vé điện tử QR code.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  placeholder="companion.email@example.com"
                  className="flex-1 bg-surface-container-lowest border border-surface-container-high rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleShare}
                  className="px-4 py-2.5 rounded-lg bg-primary-container text-on-primary-container font-semibold text-xs hover:bg-primary-container/90 transition-colors"
                >
                  Gửi Vé
                </button>
              </div>
            </div>

            {/* Return to Home CTA */}
            <Link
              href="/"
              className="w-full py-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-center font-bold text-sm text-on-surface border border-surface-container-high flex items-center justify-center gap-2 shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]">movie</span>
              <span>Khám Phá Phim Khác</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
