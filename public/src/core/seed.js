// Demo verisi. Tüm demo hesaplarının şifresi: demo1234
// (Özetler PBKDF2-SHA256 ile önceden hesaplandı; düz şifre saklanmaz.)

const HOUR = 60 * 60 * 1000;

// "day 1, 12-14" → saatlik bloklar
function hours(day, from, to) {
  const out = [];
  for (let h = from; h < to; h++) {
    out.push({ day, start: `${String(h).padStart(2, '0')}:00`, end: `${String(h + 1).padStart(2, '0')}:00` });
  }
  return out;
}

function user(id, name, email, department, salt, passwordHash, availability, role = 'user') {
  return { id, name, email, department, salt, passwordHash, availability, role, status: 'active', failedLogins: 0, lockedUntil: null };
}

export function createSeed(now = Date.now()) {
  const users = [
    user('u1', 'Ayşe Yılmaz', 'ayse.yilmaz@istun.edu.tr', 'Hemşirelik', 'a1f3c9e27b5d4086',
      'c132366c0347d9ed818c72cef0962719f79d10aadb13578b0d7ebf61ec6dd4f5', [...hours(2, 12, 14), ...hours(4, 10, 12)]),
    user('u2', 'Deniz Aydın', 'deniz.aydin@istun.edu.tr', 'Bilgisayar Mühendisliği', 'b2e4d8f16c3a5097',
      'c97072571c55d3900d0133e1c3200949bc07cd721c3ef3d5ab9ef307f17f4d26',
      [...hours(1, 12, 14), ...hours(3, 12, 14), ...hours(4, 15, 17), ...hours(5, 10, 12)]),
    user('u3', 'Mert Koç', 'mert.koc@istun.edu.tr', 'Tıp', 'c3d5e7a28b4f6018',
      '192bc284b7f0b3c6306e90c10fb268b60b957ed1d03872b40bf2f38fb1cfef62',
      [...hours(1, 16, 18), ...hours(3, 10, 12), ...hours(5, 12, 14)]),
    user('u4', 'Elif Şahin', 'elif.sahin@istun.edu.tr', 'Biyomedikal Mühendisliği', 'd4c6f8b39a5e7129',
      'bea36dd400cae7658ca545f93720b12250a26e8e34d0ce249c6ca7b54cbe2c74',
      [...hours(2, 11, 13), ...hours(4, 12, 14), ...hours(5, 13, 15)]),
    user('u5', 'Kaan Er', 'kaan.er@istun.edu.tr', 'İşletme', 'e5b7a9c4ab6f823a',
      '261b031ab870e21b2bd15c26b125d7677ea31fa092e48964412787130ec0208f', []),
    user('mod', 'Moderasyon Ekibi', 'moderator@istun.edu.tr', 'Öğrenci İşleri', 'f6a8b0d5bc7a934b',
      '8cf89b18033dc489fa6c877db2fff57bbf93a731adc6e0ca2a4e742d40913463', [], 'moderator'),
  ];

  const L = (id, sellerId, title, category, condition, price, image, description, ageHours) => ({
    id, sellerId, title, category, condition, price, description,
    images: image ? [`/assets/img/${image}.webp`] : [],
    status: 'active',
    createdAt: now - ageHours * HOUR,
    updatedAt: now - ageHours * HOUR,
  });

  const listings = [
    L('l1', 'u3', 'İnsan Anatomisi Atlası', 'kitap', 'iyi', 650, 'anatomi-atlasi',
      'Birinci sınıf anatomi derslerinde kullandım. Birkaç sayfada kurşun kalem notu var, cilt sağlam. Tıp ve sağlık bilimleri öğrencileri için ideal.', 3),
    L('l2', 'u2', 'Bilimsel Hesap Makinesi', 'elektronik', 'yeni-gibi', 450, 'hesap-makinesi',
      'Matematik ve fizik sınavlarında izin verilen model. Pili yeni değişti, kapağıyla birlikte veriyorum.', 26),
    L('l3', 'u4', 'Steteskop', 'saglik', 'iyi', 1200, 'steteskop',
      'Çift başlıklı, klinik stajda bir dönem kullanıldı. Kulaklıkları yeni, ses iletimi çok net.', 7),
    L('l4', 'u2', 'Kablosuz Kulaklık', 'elektronik', 'iyi', 1800, 'kulaklik',
      'Aktif gürültü engelleme var, kütüphanede çalışırken birebir. Pil ömrü hâlâ 20 saat civarı. Kutusu ve kablosu mevcut.', 12),
    L('l5', 'u4', 'Masa Lambası', 'yurt', 'yeni-gibi', 350, 'masa-lambasi',
      'Yurt odası için aldım, sadece bir dönem kullandım. Ayarlanabilir kol, sıcak ışık.', 30),
    L('l6', 'u1', 'Laboratuvar Önlüğü (M)', 'saglik', 'iyi', 300, 'laboratuvar-onlugu',
      'M beden, pamuklu. Yıkanmış ve ütülenmiş, lekesiz. Lab derslerine hazır.', 48),
    L('l7', 'u2', 'Mekanik Klavye', 'elektronik', 'yeni-gibi', 1400, 'klavye',
      'Kompakt %60 düzen, sessiz switch. Kod yazarken çok rahat. USB-C kablosuyla birlikte.', 60),
    L('l8', 'u4', 'Elektrikli Kettle', 'yurt', 'iyi', 400, 'kettle',
      '1 litre, hızlı kaynatıyor. Kireç temizliği yapıldı. Yurttan ayrıldığım için satıyorum.', 72),
    L('l9', 'u3', 'Sırt Çantası', 'giyim', 'iyi', 550, 'sirt-cantasi',
      '15 inç laptop bölmeli, su itici kumaş. Fermuarlar sorunsuz.', 90),
    L('l10', 'u5', 'Tablet – kaporayla ayırtılır', 'elektronik', 'yeni-gibi', 3000, null,
      'Acil satılık! Önce IBAN\'a kapora gönderin, ürünü kargoyla yollarım. Kampüste buluşamıyorum.', 5),
  ];

  const offer = (id, listingId, sellerId, buyerId, amount, status, ageHours, history) => ({
    id, listingId, sellerId, buyerId, amount, status,
    createdAt: now - ageHours * HOUR,
    updatedAt: now - ageHours * HOUR + HOUR,
    expiresAt: now - ageHours * HOUR + 48 * HOUR,
    history,
  });

  const offers = [
    offer('o1', 'l4', 'u2', 'u1', 1500, 'pending', 2,
      [{ action: 'create', by: 'u1', amount: 1500, at: now - 2 * HOUR }]),
    offer('o2', 'l2', 'u2', 'u1', 400, 'accepted', 20, [
      { action: 'create', by: 'u1', amount: 400, at: now - 20 * HOUR },
      { action: 'accept', by: 'u2', amount: 400, at: now - 19 * HOUR },
    ]),
    offer('o3', 'l5', 'u4', 'u3', 280, 'countered', 10, [
      { action: 'create', by: 'u3', amount: 280, at: now - 10 * HOUR },
      { action: 'counter', by: 'u4', amount: 320, at: now - 9 * HOUR },
    ]),
  ];
  offers[2].amount = 320;

  // Geçmiş alışverişlerden gelen puanlar (ortalama gösterimi için).
  const r = (rateeId, score, i) => ({ offerId: `gecmis-${rateeId}-${i}`, raterId: 'gecmis', rateeId, score, at: now - (i + 5) * 24 * HOUR });
  const ratings = [
    ...[5, 5, 5, 4, 5].map((s, i) => r('u2', s, i)),
    ...[5, 4].map((s, i) => r('u3', s, i)),
    ...[5, 5, 5].map((s, i) => r('u4', s, i)),
    ...[5, 4, 5].map((s, i) => r('u1', s, i)),
  ];

  const reports = [
    {
      id: 'r1', reporterId: 'u4', target: { type: 'listing', id: 'l10', ownerId: 'u5' },
      reason: 'dolandiricilik', note: 'Kampüs dışında kapora istiyor, platform kurallarına aykırı.',
      status: 'open', createdAt: now - 4 * HOUR,
    },
  ];

  const notifications = [
    { id: 'n1', userId: 'u1', text: 'Deniz Aydın, Bilimsel Hesap Makinesi için ₺400 teklifini kabul etti. Şimdi buluşma planla.', link: '#/hesabim?sekme=teklifler', read: false, at: now - 19 * HOUR },
    { id: 'n2', userId: 'u2', text: 'Ayşe Yılmaz, Kablosuz Kulaklık için ₺1.500 teklif verdi.', link: '#/hesabim?sekme=teklifler', read: false, at: now - 2 * HOUR },
    { id: 'n3', userId: 'u3', text: 'Elif Şahin, Masa Lambası için ₺320 karşı teklif verdi.', link: '#/hesabim?sekme=teklifler', read: false, at: now - 9 * HOUR },
    { id: 'n4', userId: 'mod', text: 'Moderasyon kuyruğunda 1 açık rapor var.', link: '#/moderasyon', read: false, at: now - 4 * HOUR },
  ];

  return {
    version: 1,
    seq: 100,
    session: { userId: null },
    users,
    pending: {},
    listings,
    offers,
    meetups: [],
    ratings,
    reports,
    favorites: [{ userId: 'u1', listingId: 'l3' }, { userId: 'u3', listingId: 'l4' }],
    notifications,
  };
}
