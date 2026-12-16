# Konuşma notları (sadece ekip için)

Sunum PDF'indeki her slaytın konuşmacı notu. Hocaya gitmez.

**Süre:** toplam 11 dk, demo 5 dk.

| # | Slayt | Kim anlatacak |
|---|---|---|
| 1 | Kapak | [ekip karar versin] |
| 2 | Problem | [ekip karar versin] |
| 3 | Nasıl çalışır | [ekip karar versin] |
| 4 | Canlı demo | [ekip karar versin] |
| 5 | Mimari | [ekip karar versin] |
| 6 | Sayılar | [ekip karar versin] |
| 7 | Test seviyeleri | [ekip karar versin] |
| 8 | Bulunan hatalar | [ekip karar versin] |
| 9 | AI kullanımı | [ekip karar versin] |
| 10 | Hamza – lessons learned | Hamza |
| 11 | Efe – lessons learned | Efe |
| 12 | Bera – lessons learned | Bera |
| 13 | Hüseyin – lessons learned | Hüseyin |
| 14 | Sırada ne var | [ekip karar versin] |
| 15 | Teşekkürler | [ekip karar versin] |

## 1. Kapak

Hello, we are Group 5. Our project is Kampüs Pazarı, a second-hand marketplace only for İSTÜN students. In 11 minutes: a short intro, a 5-minute live demo, how we checked quality, and one minute from each of us.

## 2. Problem

Problem first. Students sell books, headphones, furniture in WhatsApp groups. It works, but there is no trust and no structure. Our answer: campus-only accounts, tracked offers, safe meetup points, and moderation.

## 3. Nasıl çalışır

This is the whole flow in four steps. List and find, make an offer, plan a meetup on campus, then mark it sold and rate each other. The demo shows exactly this.

## 4. Canlı demo

DEMO SCRIPT (about 5 min). Before class: open sqsgroup5.pages.dev in a fresh browser window, zoom 125 %, close other tabs. Demo password for all accounts: demo1234.  
0:00–0:40 GUEST. Home page, then Keşfet. Search “kulaklık”, use one filter. Say: search is Turkish-aware (ı/i, ş/s).  
0:40–0:55 LOGIN. Type ayse.yilmaz@istun.edu.tr with a WRONG password first. Say: the message is the same for any account, so attackers can’t find real e-mails (bug #24 fix). Then log in correctly.  
0:55–2:15 AYŞE (buyer). Open “Kablosuz Kulaklık”: her ₺1,500 offer is accepted. Open meetup planning: choose A Blok, a day and a time, save. Show the campus map with the safe points.  
2:15–3:30 DENİZ (seller). Log out, log in as deniz.aydin@istun.edu.tr. Open Teklifler: accept or reject the pending offer. If the flow allows, mark an item sold and give a rating.  
3:30–4:30 MODERATOR. Log in as moderator@istun.edu.tr. Open the report queue, open one report, take a decision (warn or remove).  
4:30–5:00 MOBILE. Open dev tools, 375 px phone view: the listing page fits, no side scroll (bug #34/#42 fix). Back to slides.  
Rehearse once tonight: the demo data changes after each run (an offer accepted or a report closed stays closed).

## 5. Mimari

The app has two paths. Top: the page calls services.js, which uses pure business rules in domain/. Bottom: store.js sends data to our API on Cloudflare, which writes to a D1 database. The API imports the same domain rules, so the rules live in one place. That is also why testing was easy. With no server, store.js falls back to localStorage for local demos.

## 6. Sayılar

Six numbers. All 100 unit tests pass and every module is above 90 % coverage. Lizard: 194 of 195 functions are at complexity 10 or less; the one exception, decide, is 11 and we kept it on purpose because splitting it made it harder to read. UI tests and live smoke tests all pass. And no code went to main without a teammate’s review.

## 7. Test seviyeleri

We tested at six levels. Unit tests for the rules, Lizard for complexity, black-box scenarios for every use case, Playwright for the UI on phone and desktop, a smoke test on the live site, and finally real students using it. Black-box testing found two real bugs, which we show next.

## 8. Bulunan hatalar

Three bugs we are proud to have found ourselves. A security bug in login, a mobile layout bug, and a wrong message in the footer. Each one followed the same path: issue, pull request, review, and a test.

## 9. AI kullanımı

We used AI a lot, and we say so. AI wrote first drafts; we reviewed, tested and often changed them. Our DIR declaration covers 17 work packages across all four phases, with scores between 38 and 80. The reflection parts were written by us without AI, as the course rules say.

## 10. Hamza – lessons learned

Kişisel kısım: kendi maddelerini kendi cümlelerinle anlat, ~1 dakika, kaliteye odaklan.

## 11. Efe – lessons learned

Kişisel kısım: kendi maddelerini kendi cümlelerinle anlat, ~1 dakika, kaliteye odaklan.

## 12. Bera – lessons learned

Kişisel kısım: kendi maddelerini kendi cümlelerinle anlat, ~1 dakika, kaliteye odaklan.

## 13. Hüseyin – lessons learned

Kişisel kısım: kendi maddelerini kendi cümlelerinle anlat, ~1 dakika, kaliteye odaklan.

## 14. Sırada ne var

These come from our own reviews, the UX simulation and real user tests. Each one is a GitHub issue, so the work can continue after the course.

## 15. Teşekkürler

Thank you. We have about one minute for questions.
