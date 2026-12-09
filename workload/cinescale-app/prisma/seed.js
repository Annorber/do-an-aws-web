const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CineScale Cinema Ticketing Database...');

  // 1. Clean existing records in reverse order
  await prisma.bookingConcession.deleteMany();
  await prisma.bookingSeat.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.showtime.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.cinemaHall.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.concession.deleteMany();

  // 2. Seed Movies (from Stitch designs)
  const movies = [
    {
      id: 'movie-dune-2',
      title: 'Dune: Hành Tinh Cát - Phần 2',
      slug: 'dune-part-two',
      synopsis: 'Paul Atreides hợp lực cùng Chani và người Fremen trên hành trình báo thù những kẻ đã hủy hoại gia tộc, đứng trước lựa chọn sinh tử giữa tình yêu và vận mệnh của vũ trụ.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDujjrckj3QZ7TDuZppqJIX0Wk5MoxRlxuDztnlZ064ZVk9W3sIvBxf5qJR0Iy5BPn1i-rwySYwSxNxhsIsNQaex1C4ClaoAxW30cONUMQx0pX9g82xgWsiIs3p9Pm5_voJxTxSckbQKD2m57fcFgzf0JSKv6SPLSCiebl1dSsCpYKHKADc9FHUX9dZYnGz-p7m4ZRs3x2BcyvAEA9WZBE8o8jfqxdTaciWoZlOG6pEG9StxWSDWwgc',
      backdropUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmFaTlvKYXQIEMzt3CIzCy2YtOp7rXsxlffV70jxjJJFRI5IXso0BRozEmGjnOZN3JDPECbhJ0RuLHgnYV7MNtiTCpN4rjebgwAGBpUpugkgbdPHEZB81tibYCEKYlP36R9WOkf_3tmV49MnUfDBPAAyoE9hEdG_uiRHWaP0ZHAUJ0OAkqb6o-hFAy8qHj_Ju4ZI3-gVqbSy_0dc_J5owPdHI5X4IR195yEWiFQmC3KR7uzTbiP1-s',
      director: 'Denis Villeneuve',
      cast: 'Timothée Chalamet, Zendaya, Rebecca Ferguson, Austin Butler',
      runtimeMins: 166,
      rating: 'T16',
      genre: 'Khoa học viễn tưởng / Sử thi',
      formatTags: 'IMAX Laser 4K, Dolby Atmos',
      releaseDate: '2024-03-01',
      isNowShowing: true
    },
    {
      id: 'movie-oppenheimer',
      title: 'Oppenheimer',
      slug: 'oppenheimer',
      synopsis: 'Câu chuyện lịch sử về nhà vật lý lý thuyết J. Robert Oppenheimer, người đóng vai trò then chốt trong Dự án Manhattan phát triển vũ khí hạt nhân đầu tiên của nhân loại.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCs973CvDX0FhzV3ckUr9rpzjD8y7mTd2UFonmSAsrb-xilzPXhmJX415DYBjyHMA1ohgJ5eXuGPgmwuwBIdc_uiIRpJJWDjMQKS8s7Iv82PhUYMDrzaDS6GYyA2FzNkRGgIfjaQ12MUXHdQeRA020oIM2ocwqzvySttDZ8hjWiuCOY9SUunLB32_1eD-mBg5Zqwd0tI-3ZGFb9cQKzI6ZFoBVYN29PDumTFhXbcGM4n9aCOGbfd7xb',
      backdropUrl: null,
      director: 'Christopher Nolan',
      cast: 'Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr.',
      runtimeMins: 180,
      rating: 'T18',
      genre: 'Tiểu sử / Lịch sử / Kịch tính',
      formatTags: 'IMAX 70mm, Dolby Atmos',
      releaseDate: '2023-08-11',
      isNowShowing: true
    },
    {
      id: 'movie-godzilla-kong',
      title: 'Godzilla x Kong: Đế Chế Mới',
      slug: 'godzilla-x-kong',
      synopsis: 'Hai quái thú cổ đại hùng mạnh nhất lịch sử tái xuất cùng nhau để đối đầu với một hiểm họa tiềm ẩn từ Trái Đất Rỗng đe dọa sự tồn vong của toàn nhân loại.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoakK9uNJ3BUHoIYUADaKKZmA3HOHnGJZq3RuIH4L4PUCvs-H8gJpBMAzW8WZxfzWJWer4MEIkD0Lhti0-ANlRKMQ7eM8L6eU3jsrhy5gypScsX88T05MBTXrfiYL29Jn1T91Iw2pKwkY5sdPxkX1W8yESBifxS82dN_e38sBZCKf-4BGGNlKG9t6Tqzn9SD_lGolDvHgni781BfbxK9fV2CuLLW8JMUGgJY_22ydmAAxkuQUxdhPa',
      backdropUrl: null,
      director: 'Adam Wingard',
      cast: 'Rebecca Hall, Brian Tyree Henry, Dan Stevens',
      runtimeMins: 115,
      rating: 'T13',
      genre: 'Quái thú / Hành động / Phiêu lưu',
      formatTags: '4DX 3D, ScreenX 270°, IMAX 3D',
      releaseDate: '2024-03-29',
      isNowShowing: true
    },
    {
      id: 'movie-mai',
      title: 'Mai (Trấn Thành)',
      slug: 'mai',
      synopsis: 'Câu chuyện tình yêu đầy trắc trở nhưng sâu lắng của Mai - một người phụ nữ làm nghề mát-xa chịu nhiều định kiến và Dương - chàng nhạc sĩ trẻ phong lưu.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOstkD8z6WcvYQHQSC_uan3gFr39cwwNopd0ikUvKLBc_gnYr68d-wOYOKb81QYjNzvdsLOpwZivIDW-zDozMNLImjOPLkVEJCGP2Qc450VE4r1OqQuHFJ-FAXUL4DfzmRjQDgti63aMhCJCIrS3iNugwwfWEwl6Ujdgt1XT6uSL6hEoJYNrOWUElOAHJ2xHBXVJmcDwB1RmDxJ-CLyqPhoEUQIb4QOF8qo8r11ZDWvObKDSoczzoU',
      backdropUrl: null,
      director: 'Trấn Thành',
      cast: 'Phương Anh Đào, Tuấn Trần, Hồng Đào',
      runtimeMins: 131,
      rating: 'T18',
      genre: 'Tâm lý / Tình cảm / Xã hội',
      formatTags: 'Dolby Atmos, 2D Digital',
      releaseDate: '2024-02-10',
      isNowShowing: true
    },
    {
      id: 'movie-kungfu-panda-4',
      title: 'Kung Fu Panda 4',
      slug: 'kung-fu-panda-4',
      synopsis: 'Po chuẩn bị trở thành Thủ lĩnh tinh thần của Thung lũng Bình Yên nhưng phải tìm kiếm một Thần Long Đại Hiệp mới trước khi đối đầu với Tắc Kè Bông xảo quyệt.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkoy5cg0XVjmCI_4zLeZ_OYNDFtkfrg8JgWMtyFMG_l1sVl0-yNNOeoMc-3nbtzbOGZs4RjGviFx9xduOtW80tOAB6nR_tuwt9QGF-yYUheUhcsw4krBJvBqZmER15KctJmmiP-GzMUZlWJNPZjkIbVrB2ouOVaU0nr8__9commzPtf_Q8CAWzgaLsfnHkE0VKa-kjHghPSAWBxtwlGbQcsXj-AvaXQJqYSWvCDFbesqgB_SjhL-5O',
      backdropUrl: null,
      director: 'Mike Mitchell',
      cast: 'Jack Black, Awkwafina, Viola Davis',
      runtimeMins: 94,
      rating: 'P',
      genre: 'Hoạt hình / Hài hước / Võ thuật',
      formatTags: '2D Lồng tiếng & Phụ đề',
      releaseDate: '2024-03-08',
      isNowShowing: true
    },
    {
      id: 'movie-exhuma',
      title: 'Exhuma: Quật Mộ Trùng Ma',
      slug: 'exhuma',
      synopsis: 'Hai pháp sư, một chuyên gia phong thủy và một nhân viên tang lễ nhận lời khai quật một ngôi mộ bí ẩn tại vùng núi hẻo lánh, giải phóng ác linh cổ xưa.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCvgkfZOMu8VJEfUrKv8Dr1shB5jVAZZ-l39eQH_eMwYiUd-yjPoSwpLPjClpst4goAkz9YNAvHwyxVyRaBMeqQr1gNzNKykrw3ZFrxvEppfgo5X8TecCtNlPr0byAvori9VYUmSYDv9fUMXsQcPs9zZfVbMyeE1PXEtYkHmDrG4bvCSjsw3uGnY3VXoFougHB227lSJn-3wY4CPQ7pzbjVnBgQ_opGSJHzyr7vqwRVeelpw47mwoyz',
      backdropUrl: null,
      director: 'Jang Jae-hyun',
      cast: 'Choi Min-sik, Kim Go-eun, Lee Do-hyun',
      runtimeMins: 134,
      rating: 'T16',
      genre: 'Kinh dị / Tâm linh / Thần bí',
      formatTags: 'IMAX Laser, 2D Digital',
      releaseDate: '2024-03-15',
      isNowShowing: true
    },
    {
      id: 'movie-furiosa',
      title: 'Furiosa: Câu Chuyện Từ Mad Max',
      slug: 'furiosa-mad-max',
      synopsis: 'Thời niên thiếu của nữ chiến binh Furiosa khi bị bắt cóc khỏi Vùng Xanh và phải trải qua muôn vàn gian khổ để tìm đường trở về nhà giữa sa mạc hoang tàn.',
      posterUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpvbXQEqYTkWNzaaIc99jxD1fXFjl2rSPa3Jc6LQTuSSPvwQ4NmROX9jb-k4kMKnuVJYLy1E2yMi7eApzNPoarmXwZifPRPBFp_uF9RoBjln4rLy_nfqKdKEV1zi1AmrxxSH1rMylZw3uLEnpJrfQjBS6ou76b9TILsFLXrv0Dd9t5bLq7E0uWvPzPAAGdPBRJ2B7sD4CnSWDyw-hOiNm9iTeygYv21xW6QPq75Gx57jK3bDwBL8vJ',
      backdropUrl: null,
      director: 'George Miller',
      cast: 'Anya Taylor-Joy, Chris Hemsworth, Tom Burke',
      runtimeMins: 148,
      rating: 'T18',
      genre: 'Hành động / Hậu tận thế',
      formatTags: 'IMAX Laser 4K, 4DX',
      releaseDate: '2024-05-24',
      isNowShowing: true
    }
  ];

  for (const m of movies) {
    await prisma.movie.create({ data: m });
  }
  console.log(`✓ Seeded ${movies.length} movies.`);

  // 3. Seed Cinema Hall & Seats
  const hall = await prisma.cinemaHall.create({
    data: {
      id: 'hall-01',
      name: 'Grand Hall 01',
      format: 'IMAX with Laser',
      totalSeats: 112
    }
  });

  const seatRecords = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  for (const row of rows) {
    if (row === 'H') {
      // Couple Daybeds (CP1 -> CP4)
      for (let i = 1; i <= 4; i++) {
        seatRecords.push({
          id: `CP${i}`,
          hallId: hall.id,
          row: 'H',
          num: `0${i}`,
          type: 'COUPLE',
          price: 18.00
        });
      }
    } else {
      // Regular rows 01 to 14
      const isVip = row === 'F' || row === 'G';
      for (let num = 1; num <= 14; num++) {
        const numStr = num < 10 ? `0${num}` : `${num}`;
        seatRecords.push({
          id: `${row}${numStr}`,
          hallId: hall.id,
          row: row,
          num: numStr,
          type: isVip ? 'VIP' : 'STANDARD',
          price: isVip ? 10.50 : 7.50
        });
      }
    }
  }

  for (const s of seatRecords) {
    await prisma.seat.create({ data: s });
  }
  console.log(`✓ Seeded ${seatRecords.length} seats for Grand Hall 01.`);

  // 4. Seed Showtimes
  const showtimes = [
    { id: 'st-1430', movieId: 'movie-dune-2', hallId: hall.id, date: 'Thu, Oct 22', time: '14:30', surcharge: 2.00 },
    { id: 'st-1715', movieId: 'movie-dune-2', hallId: hall.id, date: 'Thu, Oct 22', time: '17:15', surcharge: 2.00 },
    { id: 'st-1945', movieId: 'movie-dune-2', hallId: hall.id, date: 'Thu, Oct 22', time: '19:45', surcharge: 2.00 },
    { id: 'st-2100', movieId: 'movie-dune-2', hallId: hall.id, date: 'Thu, Oct 22', time: '21:00', surcharge: 2.00 },
    { id: 'st-2230', movieId: 'movie-dune-2', hallId: hall.id, date: 'Thu, Oct 22', time: '22:30', surcharge: 2.00 },
    { id: 'st-opp-1900', movieId: 'movie-oppenheimer', hallId: hall.id, date: 'Thu, Oct 22', time: '19:00', surcharge: 3.00 },
    { id: 'st-gk-1845', movieId: 'movie-godzilla-kong', hallId: hall.id, date: 'Thu, Oct 22', time: '18:45', surcharge: 3.00 },
    { id: 'st-mai-2000', movieId: 'movie-mai', hallId: hall.id, date: 'Thu, Oct 22', time: '20:00', surcharge: 1.50 }
  ];

  for (const st of showtimes) {
    await prisma.showtime.create({ data: st });
  }
  console.log(`✓ Seeded ${showtimes.length} showtimes.`);

  // 5. Seed Concessions
  const concessions = [
    { id: 'fnb-1', name: 'IMAX Epic Duo Combo', description: 'Truffle Popcorn + 2 Sodas + Collectible Dune Tumbler', price: 14.50, category: 'COMBO', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2J9igRG1v-TLg2TWpxSU1JWJoso-iQ2HC7W_ZgEAmroMDX9g0GwTlU-7EPeD4emkFFbHkkHwkUul1DYQjVxmuPH0NaYbzYOzQVMovRj7FTZYwqRIHdVnPbQRSmhjMs3KbExaZsA2-TgmMNnBe9WFjb3-B4bo3_UcmaVLQvIaBmZhhUC4JOHk6sWCAKU6N6xYBRu49C6q1bs5mJRjombzdMUPjrvPY4XtwiBU9aOQNJFGcBoTYhdoW', isAvailable: true },
    { id: 'fnb-2', name: 'Single Cinephile Treat', description: 'Signature Popcorn + Medium Beverage', price: 9.50, category: 'COMBO', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoZnsWXNfkKdpVLOUqGRg58FnB6L2OAOmsVKOx1ZE07rO1U5TeFrwzHRrnEQfL-oqu1BsF-8wzYxs_PeJbe5vID4ralmZu1UuAzr5ftGxE44pQrZXjuxS88SSs2qDDpu0VLyBA_nIGicBXRLuo43FgnUPWLckAlW3DCdetFgyjyl_wGeIpo6P0fxjtIgcWUXaAwOTCNpAx-9uOEwxGXTTwnIKtdwmb3QIBTNXKkCYSkPiCvzBz0CiM', isAvailable: true },
    { id: 'fnb-3', name: 'Artisan Truffle Popcorn', description: 'Hand-tossed with Black Summer Truffle butter & sea salt', price: 8.50, category: 'SNACK', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1a8w3xYBNe32ThWp--APD51ogPJsOCUZNrch5CpZ5tQs3wkMnZv8wliPEN91i_FK-E3GuilBzn-Dt1w3gX_WIAZjM1J6sCsCz6X5c-LxKLAdLpliYIZPVRvKPY_PLcIWB-LVlrBEVUMeDdOnLukYnuNCLcu-twLNSnm8FhhEjjyjrm2hejzK5CD9Zx97aSm4tVBfYgyN60DDg7oL-HM_Q5_y2USk5qAAuffolh9sVSzmHBz1Y_tIw', isAvailable: true },
    { id: 'fnb-4', name: 'Smoked Jalapeño Queso', description: 'Artisan corn crisps + warm jalapeño cheese dip', price: 7.50, category: 'SNACK', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQFkC7U_pp7RJF-uu_GMziQV1PFLPhHU6M3liGfXXMLmnnTpRsn2w7G3cq47g1SrXL7k1n6_dGyJwP-YZCLA7gP31W_9aSR9GSp00sXfSzN9IhE8iSc6-Qdtww9hwgLtrAMAkcsJuukFG87__-3YBCZXnBmUMg1I4-JugZrc7t5tabHMvUbj1gTUmtgzsd-h8KFIR0k1rPwTjb6m6wIK0-0FyPZdIlp94l9lYRZODgUIV_7SZ1QK-y', isAvailable: true },
    { id: 'fnb-5', name: 'Gold Class Split Mix', description: 'Sweet Caramel & White Truffle twin tub', price: 11.00, category: 'SNACK', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCVFXsrHMrZAtLqG6DdjodeMRDWMJEzLuIZq9gEEHUtrskDcQVWrN4TXCmgyu5KXtv3Hx6ikIXUg9ITSEByHofX4-kfSZyFZvV1RT-ZceWSXY5xNASWopMx8cngw466vx1iP95owRKxj0L27VvicIj61rF6W_uWsFjZhS0XGiEsk-9iN5NG3gOE3P3YH5f1_MW_SLuPUmsASLyr0_WQ4nzEa32z5769BaAjRJaNCoj5tcrp93ZhwAvx', isAvailable: true },
    { id: 'fnb-6', name: 'Sparkling Hibiscus Tea', description: 'Cold brewed organic hibiscus & wild berries', price: 5.50, category: 'BEVERAGE', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuATuMx2popCMi_u6f080XdzTy_XtoYgRyzxgKCa2VFYCLjzI8bOHXroAdEJPEWvGhL_FczfGxTUnVsy1nE5vEpTVIuIy3MsaZaOviTlNCGPCVxVmJILAsQ1XXy6yFKik791ssWkN12fXkLQHi4B3A4v7CSk-vwb8yBKDf3UU2Ly7R0-msA-fmpsEyAdg39W0FWuvqUuqzsDXoTFMHAB-QhSv0sXF-padK_6LMchZwTM1A96HE_QpGBw', isAvailable: true }
  ];

  for (const c of concessions) {
    await prisma.concession.create({ data: c });
  }
  console.log(`✓ Seeded ${concessions.length} concessions.`);

  // 6. Seed Demo Booking (Order CS-892401)
  const demoBooking = await prisma.booking.create({
    data: {
      id: 'bkg-demo-892401',
      orderId: 'CS-892401',
      showtimeId: 'st-1715',
      customerName: 'Huy Do',
      customerEmail: 'huy.do@cinescale.vn',
      customerPhone: '+84 901 234 567',
      ticketsTotal: 21.00,
      fnbTotal: 14.50,
      discount: 0.00,
      totalAmount: 35.50,
      status: 'CONFIRMED',
      paymentMethod: 'CARD',
      seats: {
        create: [
          { id: 'bs-demo-1', showtimeId: 'st-1715', seatId: 'E07', status: 'BOOKED', price: 10.50 },
          { id: 'bs-demo-2', showtimeId: 'st-1715', seatId: 'E08', status: 'BOOKED', price: 10.50 }
        ]
      },
      concessions: {
        create: [
          { id: 'bc-demo-1', itemId: 'fnb-1', name: 'IMAX Epic Duo Combo', qty: 1, price: 14.50 }
        ]
      }
    }
  });
  console.log(`✓ Seeded Demo Booking ${demoBooking.orderId}.`);

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
