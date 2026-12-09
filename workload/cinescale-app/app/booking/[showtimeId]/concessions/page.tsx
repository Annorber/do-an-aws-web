'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface ConcessionItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  price: number;
  qty: number;
  imageUrl: string;
  badge?: string;
}

const INITIAL_CATALOG: ConcessionItem[] = [
  {
    id: 'fnb-1',
    name: 'IMAX Epic Duo Combo',
    category: 'Signature Combo',
    desc: '1 Bắp Truffle khổng lồ + 2 Nước ngọt có ga lớn + 1 Ly Tumbler lưu niệm phiên bản Dune.',
    price: 14.5,
    qty: 1,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2J9igRG1v-TLg2TWpxSU1JWJoso-iQ2HC7W_ZgEAmroMDX9g0GwTlU-7EPeD4emkFFbHkkHwkUul1DYQjVxmuPH0NaYbzYOzQVMovRj7FTZYwqRIHdVnPbQRSmhjMs3KbExaZsA2-TgmMNnBe9WFjb3-B4bo3_UcmaVLQvIaBmZhhUC4JOHk6sWCAKU6N6xYBRu49C6q1bs5mJRjombzdMUPjrvPY4XtwiBU9aOQNJFGcBoTYhdoW',
    badge: 'Bestseller',
  },
  {
    id: 'fnb-2',
    name: 'Single Cinephile Treat',
    category: 'Combo Cá Nhân',
    desc: '1 Bắp rang bơ phô mai vừa + 1 Nước ngọt có ga tự chọn cỡ vừa.',
    price: 9.5,
    qty: 0,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoZnsWXNfkKdpVLOUqGRg58FnB6L2OAOmsVKOx1ZE07rO1U5TeFrwzHRrnEQfL-oqu1BsF-8wzYxs_PeJbe5vID4ralmZu1UuAzr5ftGxE44pQrZXjuxS88SSs2qDDpu0VLyBA_nIGicBXRLuo43FgnUPWLckAlW3DCdetFgyjyl_wGeIpo6P0fxjtIgcWUXaAwOTCNpAx-9uOEwxGXTTwnIKtdwmb3QIBTNXKkCYSkPiCvzBz0CiM',
  },
  {
    id: 'fnb-3',
    name: 'Artisan Truffle Popcorn',
    category: 'Bắp Rang Thủ Công',
    desc: 'Bắp nổ tươi đảo bơ nấm Truffle đen mùa hè thơm lừng kết hợp phô mai Parmesan bào sợi.',
    price: 8.5,
    qty: 0,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1a8w3xYBNe32ThWp--APD51ogPJsOCUZNrch5CpZ5tQs3wkMnZv8wliPEN91i_FK-E3GuilBzn-Dt1w3gX_WIAZjM1J6sCsCz6X5c-LxKLAdLpliYIZPVRvKPY_PLcIWB-LVlrBEVUMeDdOnLukYnuNCLcu-twLNSnm8FhhEjjyjrm2hejzK5CD9Zx97aSm4tVBfYgyN60DDg7oL-HM_Q5_y2USk5qAAuffolh9sVSzmHBz1Y_tIw',
    badge: 'Chef Choice',
  },
  {
    id: 'fnb-4',
    name: 'Smoked Jalapeño Queso Crisps',
    category: 'Món Ăn Nóng',
    desc: 'Bánh Tortilla ngô giòn rụm kèm xốt phô mai Queso cay nồng vị ớt hun khói Jalapeño.',
    price: 7.5,
    qty: 0,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBhSVqDHEdFX3irpICi_ZjvdJScKPiuW5MlSpCGA6lQ12kTFj9xcvHFxOgWqG05NjqSeD5OwsuDlDakf04MmtPW9mr_Jbgpl-lyZWseNcikwsJ1fRto2BW8Sj80kTi_xAodPKvGHVbagTOIkKifM8gAGRpo--2Pzbf-J_7dkxpEjIPKHYFbQgdTkW4zGQingyc-pNM6y2Tp6XQSw8uni7OqUTgwPfVx9K440ZBvRZxK2NiBlZu8Yk0',
  },
  {
    id: 'fnb-5',
    name: 'Gold Class Split Mix',
    category: 'Bắp Rang 2 Vị',
    desc: 'Hộp bắp đôi ngăn chia đôi: 1 bên Caramel béo ngậy vàng óng, 1 bên Truffle phô mai mặn mà.',
    price: 11.0,
    qty: 0,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATuMx2popCMi_u6f080XdzTy_XtoYgRyzxgKCa2VFYCLjzI8bOHXroAdEJPEWvGhL_FczfGxTUnVsy1nE5vEpTVIuIy3MsaZaOviTlNCGPCVxVmJILAsQ1XXy6yFKik791ssWkN12fXkLQHi4B3A4v7CSk-vwb8yBKDf3UU2Ly7R0-msA-fmpsEyAdg39W0FWuvqUuqzsDXoTFMHAB-QhSv0sXF-padK_6LMchZwTM1A96HE_QpGBw',
  },
  {
    id: 'fnb-6',
    name: 'Sparkling Hibiscus Nitro Tea',
    category: 'Thức Uống Thủ Công',
    desc: 'Trà hoa Atiso đỏ ủ lạnh cánh hoa tươi cùng dâu rừng dại và soda sủi tăm mát lạnh sảng khoái.',
    price: 5.5,
    qty: 0,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATuMx2popCMi_u6f080XdzTy_XtoYgRyzxgKCa2VFYCLjzI8bOHXroAdEJPEWvGhL_FczfGxTUnVsy1nE5vEpTVIuIy3MsaZaOviTlNCGPCVxVmJILAsQ1XXy6yFKik791ssWkN12fXkLQHi4B3A4v7CSk-vwb8yBKDf3UU2Ly7R0-msA-fmpsEyAdg39W0FWuvqUuqzsDXoTFMHAB-QhSv0sXF-padK_6LMchZwTM1A96HE_QpGBw',
  },
];

export default function ConcessionsPage() {
  const router = useRouter();
  const params = useParams();
  const showtimeId = (params?.showtimeId as string) || 'st-1715';

  const [catalog, setCatalog] = useState<ConcessionItem[]>(INITIAL_CATALOG);
  const [bookingData, setBookingData] = useState<any>({
    ticketsSubtotal: 21.0,
    total: 24.5,
    selectedSeats: [{ id: 'E07' }, { id: 'E08' }],
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cinescale_booking');
      if (saved) {
        setBookingData(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const updateQty = (id: string, delta: number) => {
    setCatalog((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextQty = Math.max(0, item.qty + delta);
          return { ...item, qty: nextQty };
        }
        return item;
      })
    );
  };

  const fnbSubtotal = catalog.reduce((sum, item) => sum + item.price * item.qty, 0);
  const ticketsSubtotal = bookingData.ticketsSubtotal || 21.0;
  const surcharge = bookingData.surcharge || 2.0;
  const convenienceFee = bookingData.convenienceFee || 1.5;
  const grandTotal = ticketsSubtotal + fnbSubtotal + surcharge + convenienceFee;

  const handleContinue = (skip: boolean = false) => {
    const selectedFnb = skip ? [] : catalog.filter((c) => c.qty > 0);
    const updatedOrder = {
      ...bookingData,
      showtimeId,
      concessions: selectedFnb,
      fnbTotal: skip ? 0 : fnbSubtotal,
      grandTotal: skip ? ticketsSubtotal + surcharge + convenienceFee : grandTotal,
    };
    localStorage.setItem('cinescale_order', JSON.stringify(updatedOrder));
    router.push(`/booking/${showtimeId}/checkout`);
  };

  return (
    <div className="w-full flex flex-col bg-surface min-h-[calc(100vh-80px)]">
      {/* Stepper Ribbon */}
      <div className="w-full bg-surface-container-lowest border-b border-surface-container-high py-4 px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto text-xs">
            <Link href="/" className="flex items-center gap-1.5 text-tertiary hover:text-on-surface transition-colors">
              <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
              <span>01. Lịch Chiếu</span>
            </Link>
            <span className="w-6 h-px bg-surface-container-highest"></span>
            <Link
              href={`/booking/${showtimeId}/seats`}
              className="flex items-center gap-1.5 text-tertiary hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
              <span>02. Chọn Ghế</span>
            </Link>
            <span className="w-6 h-px bg-surface-container-highest"></span>
            <div className="flex items-center gap-1.5 text-on-surface font-bold bg-primary-container/20 px-2.5 py-1 rounded">
              <span className="w-4 h-4 rounded-full bg-primary-container text-on-primary-container text-[10px] flex items-center justify-center">
                3
              </span>
              <span>03. Bắp Nước & Combos</span>
            </div>
            <span className="w-6 h-px bg-surface-container-highest"></span>
            <div className="flex items-center gap-1.5 text-tertiary">
              <span className="w-4 h-4 rounded-full bg-surface-container-high text-[10px] flex items-center justify-center">
                4
              </span>
              <span>04. Thanh Toán</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-tertiary">
            <span className="material-symbols-outlined text-secondary text-[16px]">timer</span>
            <span>Giữ chỗ: 06:45</span>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="w-full px-4 md:px-12 py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Cols: Concessions Catalog */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div>
              <span className="text-primary font-semibold text-xs uppercase tracking-widest block">Thực Đơn Rạp Chiếu</span>
              <h1 className="text-2xl font-bold text-on-surface">Gourmet Concessions & Pairings</h1>
              <p className="text-xs text-tertiary mt-1">
                Các món ăn nhẹ và đồ uống được chuẩn bị nóng sốt tại Quầy FastLane VIP trước giờ chiếu 10 phút.
              </p>
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {catalog.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-container-low border border-surface-container-high rounded-xl p-4 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors shadow-lg"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover bg-surface-container-lowest shrink-0"
                    />
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-secondary font-semibold uppercase">{item.category}</span>
                        {item.badge && (
                          <span className="px-1.5 py-0.2 rounded bg-primary-container text-on-primary-container text-[10px] font-bold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-on-surface line-clamp-1">{item.name}</h3>
                      <p className="text-xs text-tertiary line-clamp-2 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-surface-container-high">
                    <span className="text-lg font-bold text-on-surface font-mono">${item.price.toFixed(2)}</span>

                    {item.qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="px-4 py-1.5 rounded-lg bg-surface-container-high hover:bg-primary-container text-on-surface hover:text-on-primary-container font-semibold text-xs transition-colors flex items-center gap-1 shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[16px]">add</span>
                        <span>Thêm</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-surface-container-high px-2 py-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-on-surface hover:bg-surface-container text-sm font-bold"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-primary font-mono px-1">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="w-6 h-6 rounded flex items-center justify-center text-on-surface hover:bg-surface-container text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 4 Cols: Order Summary Sidebar */}
          <div className="lg:col-span-4 sticky top-28 flex flex-col gap-4">
            <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">shopping_cart</span>
                  <h2 className="font-bold text-base text-on-surface">Giỏ Hàng Của Bạn</h2>
                </div>
                <span className="text-xs uppercase bg-surface-container-high text-tertiary px-2 py-0.5 rounded font-mono">
                  Dune: Part Two
                </span>
              </div>

              {/* Reserved Seats Summary */}
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-lg text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">event_seat</span>
                  <div>
                    <span className="text-tertiary block">Ghế đã chọn:</span>
                    <span className="font-bold text-on-surface font-mono">Row E • E07, E08</span>
                  </div>
                </div>
                <span className="font-mono font-bold text-on-surface">${ticketsSubtotal.toFixed(2)}</span>
              </div>

              {/* Selected F&B items */}
              <div className="flex flex-col gap-2 pt-2 border-t border-surface-container-high">
                <span className="text-[11px] text-tertiary uppercase tracking-wider">Bắp nước đã chọn:</span>
                {catalog.filter((c) => c.qty > 0).length === 0 ? (
                  <span className="text-xs text-tertiary italic">Chưa chọn món nào</span>
                ) : (
                  catalog
                    .filter((c) => c.qty > 0)
                    .map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-xs py-1">
                        <span className="text-on-surface truncate">
                          {item.qty}x {item.name}
                        </span>
                        <span className="font-mono font-medium text-on-surface">
                          ${(item.price * item.qty).toFixed(2)}
                        </span>
                      </div>
                    ))
                )}
              </div>

              {/* Price Breakdown */}
              <div className="flex flex-col gap-1.5 pt-3 border-t border-surface-container-high text-xs text-tertiary">
                <div className="flex justify-between">
                  <span>Tiền bắp nước:</span>
                  <span className="text-on-surface font-mono font-medium">${fnbSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Phụ thu & Phí dịch vụ:</span>
                  <span className="text-on-surface font-mono font-medium">${(surcharge + convenienceFee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-surface-container-high text-base font-bold text-on-surface">
                  <span>Tổng Thanh Toán:</span>
                  <span className="text-primary font-mono text-xl">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleContinue(false)}
                  className="w-full py-3 rounded-lg bg-primary-container text-on-primary-container font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary-container/90 transition-all shadow-md active:scale-[0.99]"
                >
                  <span>Tiếp Tục Thanh Toán</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleContinue(true)}
                  className="w-full py-2 text-xs text-tertiary hover:text-on-surface transition-colors text-center"
                >
                  Bỏ qua bắp nước & Đi thẳng đến thanh toán
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
