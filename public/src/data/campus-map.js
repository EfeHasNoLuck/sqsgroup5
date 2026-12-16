// İSTÜN Sütlüce Kampüsü temsili krokisi (ölçekli değildir). Yerleşim ekip tarafından
// tarif edildi: C sol üst, B sağ üst, Kafe B ile A arasında ince şerit, A sağ alt, Giriş alt orta.
// Yerelde http://localhost:5173/#/kroki adresindeki düzenleyiciyle sürüklenip
// "Kaydet" denince bu dosya otomatik olarak yeniden yazılır.
// "building": şekli üç boyutlu bina olarak çizer (height: cephe yüksekliği, floors: kat sayısı); "trees": ağaçlar.
// "walkways": yaya yolları, "stairs": merdiven kolları (girişten B ve C Blok'a yokuş yukarı çıkılır).
export default {
  "viewBox": [460,350],
  "shapes": [
    { "id": "campus", "label": "Kampüs sınırı", "d": "M40 40 L420 40 L436 56 L436 302 L420 318 L40 318 L24 302 L24 56 Z", "fill": "#141416", "stroke": "#2c2c2e", "dx": 0, "dy": 0, "locked": true },
    { "id": "bahce", "label": "A Bahçesi", "d": "M228 252 L416 252 L416 294 L228 294 Z", "fill": "#12261a", "stroke": "#1f4a2c", "dx": 0, "dy": 0, "trees": [[243,265],[259,282],[390,266],[404,282]] },
    { "id": "c-bahce", "label": "C Blok önü yeşil alan", "d": "M44 130 L206 130 L206 166 L44 166 Z", "fill": "#12261a", "stroke": "#1f4a2c", "dx": 0, "dy": 0, "trees": [[60,142],[83,155],[104,140],[129,153],[151,141],[174,155],[193,143]] },
    { "id": "c", "label": "C Blok", "d": "M44 56 L226 56 L206 122 L44 122 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "C BLOK", "x": 58, "y": 70}, "building": {"height": 34, "floors": 5} },
    { "id": "b", "label": "B Blok", "d": "M248 56 L416 56 L416 122 L228 122 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "B BLOK", "x": 262, "y": 70}, "building": {"height": 34, "floors": 5} },
    { "id": "kafe", "label": "Kafe binası", "d": "M240 146 L404 146 L404 166 L240 166 Z", "fill": "#272320", "stroke": "#4d463f", "dx": 0, "dy": 0, "building": {"height": 8, "floors": 1} },
    { "id": "a", "label": "A Blok", "d": "M228 172 L416 172 L416 240 L228 240 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "A BLOK", "x": 242, "y": 186}, "building": {"height": 34, "floors": 5} }
  ],
  "pins": [
    { "id": "c-calisma", "x": 66, "y": 80, "label": "Kütüphane", "lx": 11, "ly": 4, "anchor": "start", "attach": "c" },
    { "id": "b-calisma", "x": 345, "y": 66, "label": "Çalışma odası", "lx": 0, "ly": 16, "anchor": "middle", "attach": "b" },
    { "id": "kafe", "x": 322, "y": 152, "label": "Kafe", "lx": 0, "ly": -12, "anchor": "middle", "attach": "kafe" },
    { "id": "a-calisma", "x": 335, "y": 182, "label": "Çalışma odası", "lx": 0, "ly": 17, "anchor": "middle", "attach": "a" },
    { "id": "a-bahce", "x": 300, "y": 270, "label": "A Bahçesi", "lx": 13, "ly": 4, "anchor": "start", "attach": "bahce" }
  ],
  "gate": { "x": 230, "y": 318 },
  "walkways": [[[230,314],[217,300],[217,128]],[[217,273],[229,273]]],
  "stairs": [[[217,226],[217,190]]]
};
