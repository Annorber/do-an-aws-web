/**
 * ==========================================================================
 * CineScale - Interactive Front-end Logic
 * Modern Vanilla JS Engine with Real-time Calculation & State Management
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initial State
  const state = {
    movie: {
      title: 'Dune: Part Two',
      runtime: '166 mins',
      rating: 'T16',
      hall: 'Grand Hall 01',
      format: 'IMAX Laser 4K',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWv-jOnuAXkTIAfimkbPAwh6hqwYQIsyYCIDqMlFH4cyBN4buvoms4Qnikb2DeDTRltX4Bb2Fm8IBbDjdXrK9UK3_TwgXINFSLQ7bkx0CycNCyFekFPLjvtJ1o9NwPT8E7DZYqHwie-2p521uC3uWbYjT3hmKeTJMJBnlZPqKm9-5fh6VWNQCRCoQAVsw0WIN_6UGf1nb6yrLYMZQ66D3Je-vtXbp1IFY3Ua1sNuyrgHlYSozRIRIt'
    },
    pricing: {
      standard: 7.50,
      vip: 10.50,
      couple: 18.00,
      convenienceFee: 1.50
    },
    selectedDate: 'Thu, Oct 22',
    currentShowtime: {
      id: 'st-1715',
      time: '17:15',
      hall: 'Grand Hall 01',
      format: 'IMAX Laser',
      surcharge: 2.00
    },
    // Selected seats tracking
    selectedSeats: new Map([
      ['E07', { id: 'E07', row: 'E', num: '07', type: 'standard', price: 7.50 }],
      ['E08', { id: 'E08', row: 'E', num: '08', type: 'standard', price: 7.50 }]
    ]),
    countdownSeconds: 8 * 60 + 45 // 08:45
  };

  // Restore pre-selected movie from movies catalog if available
  try {
    const saved = localStorage.getItem('cinescale_booking');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.movie) {
        state.movie = { ...state.movie, ...parsed.movie };
        const heroTitle = document.querySelector('h1');
        if (heroTitle && state.movie.title) heroTitle.textContent = state.movie.title;
      }
      if (parsed.currentShowtime) {
        state.currentShowtime = { ...state.currentShowtime, ...parsed.currentShowtime };
      }
    }
  } catch (e) { console.error(e); }

  // 2. DOM Elements
  const elDateButtons = document.querySelectorAll('.date-picker-btn');
  const elShowtimeButtons = document.querySelectorAll('.showtime-btn');
  const elSeatsContainer = document.getElementById('seating-matrix-container');
  const elSelectedSeatsList = document.getElementById('selected-seats-chips');
  const elAssignedCount = document.getElementById('assigned-seats-count');
  const elCountdown = document.getElementById('reservation-countdown');
  const elSummaryShowtime = document.getElementById('summary-showtime');
  const elSummaryFormat = document.getElementById('summary-format');
  const elSummaryDate = document.getElementById('summary-date');
  
  // Price breakdown elements
  const elTicketsSubtotal = document.getElementById('price-tickets-subtotal');
  const elTicketsBreakdownLabel = document.getElementById('price-tickets-label');
  const elConvenienceFee = document.getElementById('price-convenience-fee');
  const elSurchargeRow = document.getElementById('price-surcharge-row');
  const elSurchargeAmount = document.getElementById('price-surcharge-amount');
  const elTotalPayable = document.getElementById('price-total-payable');
  const elBtnCheckout = document.getElementById('btn-checkout');

  // Modal elements
  const elBtnQuickModal = document.getElementById('btn-quick-modal');
  const elCheckoutModal = document.getElementById('checkout-modal');
  const elModalClose = document.getElementById('modal-close-btn');
  const elModalConfirm = document.getElementById('modal-confirm-btn');
  const elModalSummary = document.getElementById('modal-booking-details');
  const elModalTotal = document.getElementById('modal-total-amount');
  const elModalBookingCode = document.getElementById('modal-booking-code');

  // 3. Countdown Timer
  function initCountdown() {
    if (!elCountdown) return;
    const timerInterval = setInterval(() => {
      if (state.countdownSeconds <= 0) {
        clearInterval(timerInterval);
        elCountdown.textContent = '00:00 (Expired)';
        elCountdown.classList.add('text-error');
        alert('Seat hold session expired. Please re-select your seats.');
        state.selectedSeats.clear();
        updateSeatingUI();
        recalculateAndRender();
        return;
      }
      state.countdownSeconds--;
      const mins = String(Math.floor(state.countdownSeconds / 60)).padStart(2, '0');
      const secs = String(state.countdownSeconds % 60).padStart(2, '0');
      elCountdown.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  // 4. Date Picker Handler
  elDateButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elDateButtons.forEach(b => {
        b.classList.remove('bg-primary-container', 'text-on-primary-container', 'shadow-md');
        b.classList.add('bg-surface-container', 'text-tertiary');
      });
      btn.classList.remove('bg-surface-container', 'text-tertiary');
      btn.classList.add('bg-primary-container', 'text-on-primary-container', 'shadow-md');

      const day = btn.getAttribute('data-day') || '';
      const date = btn.getAttribute('data-date') || '';
      const month = btn.getAttribute('data-month') || 'Oct';
      state.selectedDate = `${day}, ${month} ${date}`;
      if (elSummaryDate) {
        elSummaryDate.textContent = `${state.selectedDate} • ${state.currentShowtime.time}`;
      }
    });
  });

  // 5. Showtime Selection Handler
  elShowtimeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elShowtimeButtons.forEach(b => {
        b.classList.remove('bg-primary-container', 'text-on-primary-container', 'shadow-md');
        b.classList.add('bg-surface-container', 'text-on-surface');
        const badge = b.querySelector('.showtime-badge');
        if (badge) badge.textContent = b.getAttribute('data-default-status') || 'Available';
      });

      btn.classList.remove('bg-surface-container', 'text-on-surface');
      btn.classList.add('bg-primary-container', 'text-on-primary-container', 'shadow-md');
      
      const badge = btn.querySelector('.showtime-badge');
      if (badge) badge.textContent = 'Selected';

      const time = btn.getAttribute('data-time') || '17:15';
      const hall = btn.getAttribute('data-hall') || 'Grand Hall 01';
      const format = btn.getAttribute('data-format') || 'IMAX Laser';
      const surcharge = parseFloat(btn.getAttribute('data-surcharge') || '0');

      state.currentShowtime = {
        id: btn.id,
        time,
        hall,
        format,
        surcharge
      };

      if (elSummaryShowtime) elSummaryShowtime.textContent = `${state.selectedDate} • ${time}`;
      if (elSummaryFormat) elSummaryFormat.textContent = `${format} • ${hall}`;
      if (elSummaryDate) elSummaryDate.textContent = `${state.selectedDate} • ${time}`;

      recalculateAndRender();
    });
  });

  // 6. Interactive Seating Map Engine
  function bindSeatClicks() {
    const seatButtons = document.querySelectorAll('.seat-cell:not(.occupied)');
    seatButtons.forEach(seat => {
      seat.addEventListener('click', () => {
        const id = seat.getAttribute('data-seat-id');
        const row = seat.getAttribute('data-row');
        const num = seat.getAttribute('data-num');
        const type = seat.getAttribute('data-type') || 'standard';
        const price = state.pricing[type] || state.pricing.standard;

        if (state.selectedSeats.has(id)) {
          // Deselect
          state.selectedSeats.delete(id);
          setSeatVisualState(seat, false, type);
        } else {
          // Select (limit to max 8 seats)
          if (state.selectedSeats.size >= 8) {
            alert('You can select a maximum of 8 seats per booking transaction.');
            return;
          }
          state.selectedSeats.set(id, { id, row, num, type, price });
          setSeatVisualState(seat, true, type);
        }

        recalculateAndRender();
      });
    });
  }

  function setSeatVisualState(seatElement, isSelected, type) {
    if (isSelected) {
      seatElement.classList.add('selected');
      if (type === 'vip') {
        seatElement.className = 'seat-cell w-6 h-6 rounded-t transition-all flex items-center justify-center font-bold text-[9px] shadow-sm bg-secondary-container text-surface-container-lowest selected';
        seatElement.innerHTML = '✓';
      } else if (type === 'couple') {
        seatElement.className = 'seat-cell w-14 h-6 rounded-t transition-all flex items-center justify-center font-bold text-[10px] shadow-sm bg-primary-container text-on-primary-container selected';
        seatElement.innerHTML = '✓ CP';
      } else {
        seatElement.className = 'seat-cell w-6 h-6 rounded-t transition-all flex items-center justify-center font-bold text-[10px] shadow-sm bg-primary-container text-on-primary-container selected';
        seatElement.innerHTML = '✓';
      }
    } else {
      seatElement.classList.remove('selected');
      seatElement.innerHTML = '';
      if (type === 'vip') {
        seatElement.className = 'seat-cell w-6 h-6 rounded-t bg-secondary-container/20 text-secondary border border-secondary-container/40 hover:bg-secondary-container/40 transition-colors';
      } else if (type === 'couple') {
        const cpNum = seatElement.getAttribute('data-num');
        seatElement.className = 'seat-cell w-14 h-6 rounded-t bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center justify-center font-label-sm text-[10px] text-tertiary';
        seatElement.textContent = `CP${cpNum}`;
      } else {
        seatElement.className = 'seat-cell w-6 h-6 rounded-t bg-surface-container-high hover:bg-surface-container-highest transition-colors';
      }
    }
  }

  function updateSeatingUI() {
    const seatButtons = document.querySelectorAll('.seat-cell:not(.occupied)');
    seatButtons.forEach(seat => {
      const id = seat.getAttribute('data-seat-id');
      const type = seat.getAttribute('data-type') || 'standard';
      setSeatVisualState(seat, state.selectedSeats.has(id), type);
    });
  }

  // 7. Dynamic Price Calculation & Summary Render
  function recalculateAndRender() {
    const seatCount = state.selectedSeats.size;
    if (elAssignedCount) {
      elAssignedCount.textContent = `Assigned Seats (${seatCount})`;
    }

    // Render chips
    if (elSelectedSeatsList) {
      elSelectedSeatsList.innerHTML = '';
      if (seatCount === 0) {
        elSelectedSeatsList.innerHTML = `
          <div class="text-tertiary text-body-sm py-2 italic flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[16px]">info</span>
            Please tap seats on the auditorium map to reserve.
          </div>
        `;
      } else {
        state.selectedSeats.forEach(seat => {
          const chip = document.createElement('div');
          chip.className = 'flex items-center gap-2 px-space-sm py-1.5 rounded bg-surface-container text-on-surface font-label-md text-label-md border border-surface-container-high animate-fadeIn';
          
          const dotColor = seat.type === 'vip' ? 'bg-secondary' : 'bg-primary-container';
          const typeLabel = seat.type === 'couple' ? 'Couple' : (seat.type === 'vip' ? 'VIP' : 'Std');

          chip.innerHTML = `
            <span class="w-2 h-2 rounded-full ${dotColor}"></span>
            <span>Row ${seat.row} - ${seat.id} (${typeLabel})</span>
            <span class="text-tertiary text-body-sm font-semibold">$${seat.price.toFixed(2)}</span>
            <button type="button" class="text-tertiary hover:text-primary transition-colors ml-1 p-0.5" title="Remove seat">
              <span class="material-symbols-outlined text-[14px]">close</span>
            </button>
          `;

          // Remove on click
          chip.querySelector('button').addEventListener('click', (e) => {
            e.stopPropagation();
            state.selectedSeats.delete(seat.id);
            const seatDom = document.querySelector(`[data-seat-id="${seat.id}"]`);
            if (seatDom) setSeatVisualState(seatDom, false, seat.type);
            recalculateAndRender();
          });

          elSelectedSeatsList.appendChild(chip);
        });
      }
    }

    // Calculate subtotal
    let ticketsSubtotal = 0;
    state.selectedSeats.forEach(seat => {
      ticketsSubtotal += seat.price;
    });

    const convenienceFee = seatCount > 0 ? state.pricing.convenienceFee : 0;
    const surcharge = seatCount > 0 ? (state.currentShowtime.surcharge || 0) : 0;
    const totalPayable = ticketsSubtotal + convenienceFee + surcharge;

    // Update Price Breakdown DOM
    if (elTicketsSubtotal) elTicketsSubtotal.textContent = `$${ticketsSubtotal.toFixed(2)}`;
    if (elTicketsBreakdownLabel) elTicketsBreakdownLabel.textContent = `Tickets (${seatCount}x Seats)`;
    if (elConvenienceFee) elConvenienceFee.textContent = `$${convenienceFee.toFixed(2)}`;

    if (elSurchargeRow && elSurchargeAmount) {
      if (surcharge > 0) {
        elSurchargeRow.style.display = 'flex';
        elSurchargeAmount.textContent = `$${surcharge.toFixed(2)}`;
      } else {
        elSurchargeRow.style.display = 'none';
      }
    }

    if (elTotalPayable) elTotalPayable.textContent = `$${totalPayable.toFixed(2)}`;

    // Toggle checkout button state
    if (elBtnCheckout) {
      if (seatCount > 0) {
        elBtnCheckout.removeAttribute('disabled');
        elBtnCheckout.classList.remove('opacity-50', 'cursor-not-allowed');
        elBtnCheckout.classList.add('hover:bg-primary-container/90', 'cursor-pointer');
      } else {
        elBtnCheckout.setAttribute('disabled', 'true');
        elBtnCheckout.classList.add('opacity-50', 'cursor-not-allowed');
        elBtnCheckout.classList.remove('hover:bg-primary-container/90', 'cursor-pointer');
      }
    }
  }

  // 8. Checkout Flow Handler
  function saveCurrentBooking() {
    let ticketsSubtotal = 0;
    state.selectedSeats.forEach(s => ticketsSubtotal += s.price);
    const fee = state.pricing.convenienceFee;
    const surcharge = state.currentShowtime.surcharge;
    const total = ticketsSubtotal + fee + surcharge;
    const seatNames = Array.from(state.selectedSeats.keys()).join(', ');
    const firstRow = state.selectedSeats.values().next().value?.row || 'E';

    const bookingData = {
      movie: state.movie,
      selectedDate: state.selectedDate,
      currentShowtime: state.currentShowtime,
      selectedSeats: Array.from(state.selectedSeats.values()),
      seatsText: `Row ${firstRow} • ${seatNames}`,
      pricing: state.pricing,
      ticketsSubtotal: ticketsSubtotal,
      convenienceFee: fee,
      surcharge: surcharge,
      total: total
    };

    localStorage.setItem('cinescale_booking', JSON.stringify(bookingData));
    return bookingData;
  }

  // Primary Action: Navigate to Concessions
  if (elBtnCheckout) {
    elBtnCheckout.addEventListener('click', () => {
      if (state.selectedSeats.size === 0) {
        alert('Please select at least one seat before proceeding.');
        return;
      }
      saveCurrentBooking();
      window.location.href = 'concessions.html';
    });
  }

  // Quick Preview Modal Handler
  function openQuickModal() {
    if (state.selectedSeats.size === 0) {
      alert('Please select at least one seat to preview booking.');
      return;
    }
    const booking = saveCurrentBooking();
    const randomCode = 'CS-' + Math.floor(100000 + Math.random() * 900000);
    if (elModalBookingCode) elModalBookingCode.textContent = randomCode;

    const seatNames = Array.from(state.selectedSeats.keys()).join(', ');

    if (elModalSummary) {
      elModalSummary.innerHTML = `
        <div class="flex justify-between py-1 border-b border-surface-container-high text-body-sm">
          <span class="text-tertiary">Movie:</span>
          <span class="font-semibold text-on-surface">${state.movie.title}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-surface-container-high text-body-sm">
          <span class="text-tertiary">Showtime:</span>
          <span class="font-semibold text-on-surface">${state.selectedDate} • ${state.currentShowtime.time}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-surface-container-high text-body-sm">
          <span class="text-tertiary">Hall & Format:</span>
          <span class="font-semibold text-secondary">${state.currentShowtime.hall} (${state.currentShowtime.format})</span>
        </div>
        <div class="flex justify-between py-1 border-b border-surface-container-high text-body-sm">
          <span class="text-tertiary">Reserved Seats:</span>
          <span class="font-semibold text-primary">${seatNames}</span>
        </div>
      `;
    }

    if (elModalTotal) elModalTotal.textContent = `$${booking.total.toFixed(2)}`;
    if (elCheckoutModal) elCheckoutModal.classList.remove('modal-hidden');
  }

  if (elBtnQuickModal) {
    elBtnQuickModal.addEventListener('click', openQuickModal);
  }

  if (elModalClose && elCheckoutModal) {
    elModalClose.addEventListener('click', () => {
      elCheckoutModal.classList.add('modal-hidden');
    });
  }

  if (elModalConfirm) {
    elModalConfirm.addEventListener('click', () => {
      saveCurrentBooking();
      window.location.href = 'checkout.html';
    });
  }

  // 9. Initial Execution
  bindSeatClicks();
  updateSeatingUI();
  recalculateAndRender();
  initCountdown();
});
