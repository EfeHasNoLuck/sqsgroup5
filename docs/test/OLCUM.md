# Kalite ölçümü (otomatik üretilir: `npm run quality`)

Testler: 44/44 geçti. Eşikler: satır ve dal kapsamı >= %90, McCabe CCN <= 10. Aşanlar **kalın** ve ⚠ ile işaretlidir.

## Kapsam (modül başına)

| Modül | Satır % | Dal % |
| --- | ---: | ---: |
| public/src/domain/auth.js | 90.29 | **83.33 ⚠** |
| public/src/domain/config.js | 95.71 | 100.00 |
| public/src/domain/listings.js | 100.00 | 94.37 |
| public/src/domain/meetups.js | **88.29 ⚠** | 95.56 |
| public/src/domain/offers.js | 99.28 | 98.04 |
| public/src/domain/trust.js | 100.00 | 96.97 |

## McCabe CCN (fonksiyon başına, 80 fonksiyon)

| Modül | Fonksiyon | CCN |
| --- | --- | ---: |
| public/src/domain/listings.js | validateListing | **17 ⚠** |
| public/src/domain/listings.js | filterListings | **16 ⚠** |
| public/src/domain/listings.js | (anonim, satır 81) | **11 ⚠** |
| public/src/domain/offers.js | transitionOffer | **11 ⚠** |
| public/src/domain/trust.js | validateRating | **11 ⚠** |
| public/src/domain/meetups.js | validateMeetupRequest | 10 |
| public/src/domain/meetups.js | generateSlots | 9 |
| public/src/domain/trust.js | validateReport | 9 |
| public/src/domain/auth.js | checkVerificationCode | 7 |
| public/src/domain/offers.js | validateNewOffer | 7 |
| public/src/domain/meetups.js | mergeAvailability | 6 |
| public/src/domain/trust.js | resolveReport | 6 |
| public/src/domain/auth.js | validatePassword | 5 |
| public/src/domain/auth.js | validateRegistration | 5 |
| public/src/domain/auth.js | recordFailedLogin | 5 |
| public/src/domain/listings.js | parsePrice | 5 |
| public/src/domain/offers.js | validateAmount | 5 |
| public/src/domain/trust.js | canMarkSold | 5 |
| public/src/domain/listings.js | validatePhoto | 4 |
| public/src/domain/listings.js | canModifyListing | 4 |
| public/src/domain/auth.js | isUniversityEmail | 3 |
| public/src/domain/config.js | labelOf | 3 |
| public/src/domain/meetups.js | (anonim, satır 67) | 3 |
| public/src/domain/meetups.js | canCancelMeetup | 3 |
| public/src/domain/offers.js | awaitingParty | 3 |
| public/src/domain/offers.js | (anonim, satır 71) | 3 |
| public/src/domain/offers.js | expireIfNeeded | 3 |
| public/src/domain/trust.js | (anonim, satır 53) | 3 |
| public/src/domain/auth.js | normalizeEmail | 2 |
| public/src/domain/auth.js | emailDomain | 2 |
| public/src/domain/auth.js | (anonim, satır 23) | 2 |
| public/src/domain/auth.js | createVerificationCode | 2 |
| public/src/domain/auth.js | isLocked | 2 |
| public/src/domain/auth.js | hashPassword | 2 |
| public/src/domain/listings.js | fold | 2 |
| public/src/domain/meetups.js | parseHHMM | 2 |
| public/src/domain/meetups.js | overlaps | 2 |
| public/src/domain/meetups.js | (anonim, satır 61) | 2 |
| public/src/domain/meetups.js | order | 2 |
| public/src/domain/meetups.js | (anonim, satır 110) | 2 |
| public/src/domain/offers.js | isOpen | 2 |
| public/src/domain/trust.js | (anonim, satır 13) | 2 |
| public/src/domain/trust.js | (anonim, satır 24) | 2 |
| public/src/domain/trust.js | averageRating | 2 |
| public/src/domain/trust.js | (anonim, satır 56) | 2 |
| public/src/domain/trust.js | (anonim, satır 86) | 2 |
| public/src/domain/trust.js | addFavorite | 2 |
| public/src/domain/trust.js | (anonim, satır 93) | 2 |
| public/src/domain/trust.js | (anonim, satır 99) | 2 |
| public/src/domain/trust.js | priceDropRecipients | 2 |
| public/src/domain/auth.js | recordSuccessfulLogin | 1 |
| public/src/domain/auth.js | (anonim, satır 89) | 1 |
| public/src/domain/auth.js | (anonim, satır 95) | 1 |
| public/src/domain/auth.js | randomSalt | 1 |
| public/src/domain/auth.js | secureRandomInt | 1 |
| public/src/domain/config.js | (anonim, satır 68) | 1 |
| public/src/domain/listings.js | (anonim, satır 38) | 1 |
| public/src/domain/listings.js | (anonim, satır 39) | 1 |
| public/src/domain/listings.js | (anonim, satır 89) | 1 |
| public/src/domain/listings.js | (anonim, satır 95) | 1 |
| public/src/domain/listings.js | (anonim, satır 96) | 1 |
| public/src/domain/listings.js | yeni | 1 |
| public/src/domain/meetups.js | (anonim, satır 41) | 1 |
| public/src/domain/meetups.js | (anonim, satır 50) | 1 |
| public/src/domain/meetups.js | (anonim, satır 59) | 1 |
| public/src/domain/meetups.js | (anonim, satır 64) | 1 |
| public/src/domain/meetups.js | (anonim, satır 65) | 1 |
| public/src/domain/meetups.js | createMeetup | 1 |
| public/src/domain/meetups.js | (anonim, satır 101) | 1 |
| public/src/domain/offers.js | minOfferAmount | 1 |
| public/src/domain/offers.js | createOffer | 1 |
| public/src/domain/trust.js | (anonim, satır 32) | 1 |
| public/src/domain/trust.js | (anonim, satır 48) | 1 |
| public/src/domain/trust.js | (anonim, satır 73) | 1 |
| public/src/domain/trust.js | removeFavorite | 1 |
| public/src/domain/trust.js | (anonim, satır 99) | 1 |
| public/src/domain/trust.js | (anonim, satır 104) | 1 |
| public/src/domain/trust.js | (anonim, satır 104) | 1 |
| public/src/domain/trust.js | (anonim, satır 105) | 1 |
| public/src/domain/trust.js | pruneFavorites | 1 |

## Eşik aşımları

- Kapsam: public/src/domain/auth.js (satır 90.29, dal 83.33)
- Kapsam: public/src/domain/meetups.js (satır 88.29, dal 95.56)
- CCN: public/src/domain/listings.js validateListing (17)
- CCN: public/src/domain/listings.js filterListings (16)
- CCN: public/src/domain/listings.js (anonim, satır 81) (11)
- CCN: public/src/domain/offers.js transitionOffer (11)
- CCN: public/src/domain/trust.js validateRating (11)

## Yorum

En karmaşık üç fonksiyon `validateListing` (CCN 17), `filterListings` (16, içindeki süzgeç işlevi ayrıca 11) ve `transitionOffer` (11; `validateRating` de 11 ile aynı seviyede). İlk ikisinin karmaşıklığı kodun kötü yazılmasından değil, çok sayıda bağımsız ve düz `if` kuralını tek işlevde toplamasından gelir: `validateListing` başlık, açıklama, kategori, durum, fiyat ve fotoğrafı sırayla denetleyip her kuralı bir hata alanına yazar; `filterListings` fiyat aralığı doğrulaması, kategori/durum/fiyat/arama süzgeçleri ve sıralamayı birleştirir. `transitionOffer` ise teklif durum makinesinin (süre dolumu, geçiş izni, rol, karşı teklif) tüm dallarını taşır. Hiçbirinde iç içe derin döngü ya da gizli durum yok, dallar okunaklı ve testler dalların %94–98'ini kapsıyor. Bu yüzden demo için sadeleştirme zorunlu değil. İsteniyorsa en ucuz iyileştirme, `validateListing`'i alan başına küçük doğrulayıcılara (`validateTitle`, `validatePrice` gibi) ve `filterListings`'teki süzgeç işlevini ayrı bir `matches(listing, filters)` işlevine bölmektir; böylece her parça CCN ≤ 10 olur. Bu değişiklik davranışı değiştirmediği için ayrı bir PR'da, mevcut testler koruyucu olarak çalıştırılarak yapılabilir; bu PR'da yapılmadı.
