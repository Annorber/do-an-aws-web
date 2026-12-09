import Link from 'next/link';

interface MovieItem {
  id: string;
  title: string;
  synopsis: string;
  posterUrl: string;
  genre: string;
  rating: string;
  runtime: string;
  format: string;
  stars: string;
  showtimes: { time: string; id: string; badge?: string }[];
}

const MOVIES: MovieItem[] = [
  {
    id: 'dune-2',
    title: 'Dune: Hành Tinh Cát - Phần 2',
    synopsis: 'Paul Atreides hợp lực cùng Chani và người Fremen trên hành trình báo thù những kẻ đã hủy hoại gia tộc.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDujjrckj3QZ7TDuZppqJIX0Wk5MoxRlxuDztnlZ064ZVk9W3sIvBxf5qJR0Iy5BPn1i-rwySYwSxNxhsIsNQaex1C4ClaoAxW30cONUMQx0pX9g82xgWsiIs3p9Pm5_voJxTxSckbQKD2m57fcFgzf0JSKv6SPLSCiebl1dSsCpYKHKADc9FHUX9dZYnGz-p7m4ZRs3x2BcyvAEA9WZBE8o8jfqxdTaciWoZlOG6pEG9StxWSDWwgc',
    genre: 'Khoa học viễn tưởng / Sử thi',
    rating: 'T16',
    runtime: '166 phút',
    format: 'IMAX Laser 4K',
    stars: '8.8',
    showtimes: [
      { time: '14:30', id: 'st-1430' },
      { time: '17:15', id: 'st-1715', badge: 'IMAX Laser' },
      { time: '19:45', id: 'st-1945' },
      { time: '21:00', id: 'st-2100' },
    ],
  },
  {
    id: 'godzilla-kong',
    title: 'Godzilla x Kong: Đế Chế Mới',
    synopsis: 'Hai quái thú cổ đại hùng mạnh nhất lịch sử tái xuất cùng nhau để đối đầu với hiểm họa từ Trái Đất Rỗng.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoakK9uNJ3BUHoIYUADaKKZmA3HOHnGJZq3RuIH4L4PUCvs-H8gJpBMAzW8WZxfzWJWer4MEIkD0Lhti0-ANlRKMQ7eM8L6eU3jsrhy5gypScsX88T05MBTXrfiYL29Jn1T91Iw2pKwkY5sdPxkX1W8yESBifxS82dN_e38sBZCKf-4BGGNlKG9t6Tqzn9SD_lGolDvHgni781BfbxK9fV2CuLLW8JMUGgJY_22ydmAAxkuQUxdhPa',
    genre: 'Quái thú / Hành động / Phiêu lưu',
    rating: 'T13',
    runtime: '115 phút',
    format: '4DX 3D Laser',
    stars: '7.4',
    showtimes: [
      { time: '13:30', id: 'st-1430' },
      { time: '16:15', id: 'st-1715' },
      { time: '18:45', id: 'st-gk-1845', badge: '4DX 3D' },
      { time: '21:20', id: 'st-2100' },
    ],
  },
  {
    id: 'mai',
    title: 'Mai (Trấn Thành)',
    synopsis: 'Tác phẩm tình cảm tâm lý xã hội sâu sắc xoay quanh cuộc đời của người phụ nữ tên Mai.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOstkD8z6WcvYQHQSC_uan3gFr39cwwNopd0ikUvKLBc_gnYr68d-wOYOKb81QYjNzvdsLOpwZivIDW-zDozMNLImjOPLkVEJCGP2Qc450VE4r1OqQuHFJ-FAXUL4DfzmRjQDgti63aMhCJCIrS3iNugwwfWEwl6Ujdgt1XT6uSL6hEoJYNrOWUElOAHJ2xHBXVJmcDwB1RmDxJ-CLyqPhoEUQIb4QOF8qo8r11ZDWvObKDSoczzoU',
    genre: 'Tâm lý / Xã hội',
    rating: 'T18',
    runtime: '131 phút',
    format: 'Dolby Atmos',
    stars: '8.2',
    showtimes: [
      { time: '15:00', id: 'st-1430' },
      { time: '18:00', id: 'st-1715' },
      { time: '20:30', id: 'st-mai-2000' },
    ],
  },
  {
    id: 'kungfu-panda',
    title: 'Kung Fu Panda 4',
    synopsis: 'Po bước vào hành trình tìm kiếm Thần Long Đại Hiệp mới trước khi đối đầu với Tắc Kè Bông.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkoy5cg0XVjmCI_4zLeZ_OYNDFtkfrg8JgWMtyFMG_l1sVl0-yNNOeoMc-3nbtzbOGZs4RjGviFx9xduOtW80tOAB6nR_tuwt9QGF-yYUheUhcsw4krBJvBqZmER15KctJmmiP-GzMUZlWJNPZjkIbVrB2ouOVaU0nr8__9commzPtf_Q8CAWzgaLsfnHkE0VKa-kjHghPSAWBxtwlGbQcsXj-AvaXQJqYSWvCDFbesqgB_SjhL-5O',
    genre: 'Hoạt hình / Hài hước / Võ thuật',
    rating: 'P',
    runtime: '94 phút',
    format: '2D Lồng tiếng',
    stars: '7.8',
    showtimes: [
      { time: '10:30', id: 'st-1430' },
      { time: '13:15', id: 'st-1430' },
      { time: '16:00', id: 'st-1715' },
    ],
  },
  {
    id: 'exhuma',
    title: 'Exhuma: Quật Mộ Trùng Ma',
    synopsis: 'Hai pháp sư và chuyên gia phong thủy nhận lời khai quật một ngôi mộ bí ẩn, đánh thức thế lực hắc ám.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCvgkfZOMu8VJEfUrKv8Dr1shB5jVAZZ-l39eQH_eMwYiUd-yjPoSwpLPjClpst4goAkz9YNAvHwyxVyRaBMeqQr1gNzNKykrw3ZFrxvEppfgo5X8TecCtNlPr0byAvori9VYUmSYDv9fUMXsQcPs9zZfVbMyeE1PXEtYkHmDrG4bvCSjsw3uGnY3VXoFougHB227lSJn-3wY4CPQ7pzbjVnBgQ_opGSJHzyr7vqwRVeelpw47mwoyz',
    genre: 'Kinh dị / Tâm linh / Bí ẩn',
    rating: 'T16',
    runtime: '134 phút',
    format: 'IMAX Laser Sub',
    stars: '8.5',
    showtimes: [
      { time: '17:30', id: 'st-1715' },
      { time: '20:15', id: 'st-1945' },
      { time: '22:45', id: 'st-2230', badge: 'Midnight' },
    ],
  },
  {
    id: 'furiosa',
    title: 'Furiosa: Câu Chuyện Từ Mad Max',
    synopsis: 'Khám phá quá khứ khốc liệt của nữ chiến binh Furiosa trong thế giới hậu tận thế đầy cuồng nộ.',
    posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpvbXQEqYTkWNzaaIc99jxD1fXFjl2rSPa3Jc6LQTuSSPvwQ4NmROX9jb-k4kMKnuVJYLy1E2yMi7eApzNPoarmXwZifPRPBFp_uF9RoBjln4rLy_nfqKdKEV1zi1AmrxxSH1rMylZw3uLEnpJrfQjBS6ou76b9TILsFLXrv0Dd9t5bLq7E0uWvPzPAAGdPBRJ2B7sD4CnSWDyw-hOiNm9iTeygYv21xW6QPq75Gx57jK3bDwBL8vJ',
    genre: 'Hành động / Hậu tận thế',
    rating: 'T18',
    runtime: '148 phút',
    format: 'IMAX Laser 4K',
    stars: '8.6',
    showtimes: [
      { time: '14:00', id: 'st-1430' },
      { time: '19:15', id: 'st-1945' },
      { time: '21:45', id: 'st-2100' },
    ],
  },
];

export default function MoviesPage() {
  return (
    <div className="w-full flex flex-col">
      {/* 1. Hero Featured Spotlight */}
      <section className="relative w-full -mt-20 overflow-hidden bg-surface-container-lowest min-h-[580px] lg:min-h-[640px] flex flex-col justify-end">
        <div className="absolute inset-0 w-full h-full">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWv-jOnuAXkTIAfimkbPAwh6hqwYQIsyYCIDqMlFH4cyBN4buvoms4Qnikb2DeDTRltX4Bb2Fm8IBbDjdXrK9UK3_TwgXINFSLQ7bkx0CycNCyFekFPLjvtJ1o9NwPT8E7DZYqHwie-2p521uC3uWbYjT3hmKeTJMJBnlZPqKm9-5fh6VWNQCRCoQAVsw0WIN_6UGf1nb6yrLYMZQ66D3Je-vtXbp1IFY3Ua1sNuyrgHlYSozRIRIt"
            alt="Dune Part Two Background"
            className="w-full h-full object-cover opacity-60 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/60 to-surface/20"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/40 to-transparent"></div>
        </div>

        <div className="relative z-10 w-full px-4 md:px-12 pt-36 pb-12 max-w-5xl flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-semibold uppercase tracking-wider">
              T16
            </span>
            <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface">166 mins</span>
            <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-secondary font-semibold">IMAX Laser 4K</span>
            <span className="px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface">Dolby Atmos</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight text-on-surface">
            Dune: Hành Tinh Cát - Phần 2
          </h1>

          <p className="text-sm md:text-base text-tertiary max-w-2xl line-clamp-2 leading-relaxed">
            Paul Atreides hợp lực cùng Chani và người Fremen trên hành trình báo thù những kẻ đã hủy hoại gia tộc, đứng trước lựa chọn sinh tử giữa tình yêu và vận mệnh của vũ trụ.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/booking/st-1715/seats"
              className="px-6 py-3 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary-container/90 transition-all font-semibold text-sm flex items-center gap-2 shadow-lg"
            >
              <span className="material-symbols-outlined text-[20px]">confirmation_number</span>
              <span>Đặt Vé Ngay (Suất 17:15)</span>
            </Link>
            <button className="px-6 py-3 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-all font-semibold text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-secondary">play_circle</span>
              <span>Xem Trailer</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Curated Cinema Collections Bento */}
      <section className="w-full px-4 md:px-12 py-10 bg-surface-container-lowest">
        <div className="flex flex-col gap-6 max-w-7xl mx-auto">
          <div>
            <span className="text-primary font-semibold text-xs uppercase tracking-widest block">Bộ Sưu Tập</span>
            <h2 className="text-2xl font-bold text-on-surface">Tuyển Tập Điện Ảnh Chọn Lọc</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col justify-between min-h-[140px] hover:border-primary/50 transition-colors">
              <span className="material-symbols-outlined text-secondary text-3xl">theaters</span>
              <div>
                <h3 className="font-bold text-base text-on-surface">Đại Tiệc Màn Ảnh Khổng Lồ 1.43:1</h3>
                <p className="text-xs text-tertiary mt-1">Trải nghiệm kích thước khung hình choáng ngợp tại rạp IMAX Grand Hall.</p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col justify-between min-h-[140px] hover:border-primary/50 transition-colors">
              <span className="material-symbols-outlined text-primary text-3xl">local_activity</span>
              <div>
                <h3 className="font-bold text-base text-on-surface">Khung Giờ 23:00 Cho Cú Đêm</h3>
                <p className="text-xs text-tertiary mt-1">Các suất chiếu muộn đặc biệt với giá vé ưu đãi và bắp nước miễn phí.</p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-low border border-surface-container-high flex flex-col justify-between min-h-[140px] hover:border-primary/50 transition-colors">
              <span className="material-symbols-outlined text-tertiary text-3xl">camera_roll</span>
              <div>
                <h3 className="font-bold text-base text-on-surface">Điện Ảnh Nghệ Thuật & Độc Lập</h3>
                <p className="text-xs text-tertiary mt-1">Những tác phẩm điện ảnh sâu sắc đạt giải thưởng quốc tế.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Movie Grid Catalog */}
      <section className="w-full px-4 md:px-12 py-12 bg-surface">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-primary font-semibold text-xs uppercase tracking-widest block">Lịch Chiếu</span>
              <h2 className="text-2xl font-bold text-on-surface">Phim Đang Chiếu Tại CineScale</h2>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold shadow-sm">
                Đang Chiếu (18 Phim)
              </button>
              <button className="px-4 py-1.5 rounded-lg bg-surface-container text-tertiary hover:text-on-surface text-xs font-semibold transition-colors">
                Sắp Chiếu
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOVIES.map((movie) => (
              <article
                key={movie.id}
                className="group rounded-2xl bg-surface-container-low border border-surface-container-high overflow-hidden flex flex-col justify-between hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 shadow-xl"
              >
                {/* Poster */}
                <div className="relative w-full aspect-[2/3] overflow-hidden bg-surface-container-lowest">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-black/60"></div>

                  <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-surface-container-lowest/90 backdrop-blur-md text-secondary text-[11px] font-bold uppercase">
                      {movie.format}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface text-[11px] font-bold">
                      {movie.rating}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="bg-surface-container-high/80 backdrop-blur-md px-2 py-0.5 rounded text-tertiary">
                      {movie.runtime}
                    </span>
                    <div className="flex items-center gap-1 bg-surface-container-lowest/80 backdrop-blur-md px-2 py-0.5 rounded text-secondary font-bold">
                      <span className="material-symbols-outlined text-[14px]">star</span>
                      <span>{movie.stars}</span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-secondary font-semibold uppercase">{movie.genre}</span>
                    <h3 className="font-bold text-lg text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                      {movie.title}
                    </h3>
                    <p className="text-xs text-tertiary line-clamp-2 leading-relaxed">{movie.synopsis}</p>
                  </div>

                  {/* Showtimes */}
                  <div className="flex flex-col gap-1.5 pt-2 border-t border-surface-container-high">
                    <span className="text-[11px] text-tertiary">Suất chiếu kế tiếp:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {movie.showtimes.map((st) => (
                        <Link
                          key={st.id + st.time}
                          href={`/booking/${st.id}/seats`}
                          className={`px-2.5 py-1 rounded text-xs transition-colors ${
                            st.badge
                              ? 'bg-secondary-container/20 text-secondary font-semibold hover:bg-secondary-container hover:text-on-secondary'
                              : 'bg-surface-container-high text-on-surface hover:bg-primary-container hover:text-on-primary-container'
                          }`}
                        >
                          {st.time}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="pt-2">
                    <Link
                      href={`/booking/${movie.showtimes[0].id}/seats`}
                      className="w-full py-2.5 rounded-lg bg-primary-container text-on-primary-container font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-primary-container/90 transition-colors shadow-md"
                    >
                      <span className="material-symbols-outlined text-[16px]">confirmation_number</span>
                      <span>Xem Lịch Chiếu & Đặt Vé</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
