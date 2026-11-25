// İSTÜN Sütlüce Kampüsü temsili krokisi (ölçekli değildir). Yerleşim ekip tarafından
// tarif edildi: C sol üst, B sağ üst, Kafe B ile A arasında ince şerit, A sağ alt, Giriş alt orta.
// Yerelde http://localhost:5173/#/kroki adresindeki düzenleyiciyle sürüklenip
// "Kaydet" denince bu dosya otomatik olarak yeniden yazılır.
export default {
  "viewBox": [460,350],
  "shapes": [
    { "id": "campus", "label": "Kampüs sınırı", "d": "M40 40 L420 40 L436 56 L436 302 L420 318 L40 318 L24 302 L24 56 Z", "fill": "#141416", "stroke": "#2c2c2e", "dx": 0, "dy": 0, "locked": true },
    { "id": "bahce", "label": "A Bahçesi", "d": "M228 252 L416 252 L416 294 L228 294 Z", "fill": "#12261a", "stroke": "#1f4a2c", "dx": 0, "dy": 0 },
    { "id": "c", "label": "C Blok", "d": "M44 56 L232 56 L212 122 L44 122 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "C BLOK", "x": 58, "y": 74} },
    { "id": "b", "label": "B Blok", "d": "M248 56 L416 56 L416 122 L228 122 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "B BLOK", "x": 262, "y": 74} },
    { "id": "kafe", "label": "Kafe binası", "d": "M240 142 L404 142 L404 152 L240 152 Z", "fill": "#2a2116", "stroke": "#5c4422", "dx": 0, "dy": 0 },
    { "id": "a", "label": "A Blok", "d": "M228 172 L416 172 L416 240 L228 240 Z", "fill": "#1f1f22", "stroke": "#48484a", "dx": 0, "dy": 0, "tag": {"text": "A BLOK", "x": 242, "y": 190} }
  ],
  "pins": [
    { "id": "c-calisma", "x": 128, "y": 84, "label": "Çalışma odası", "lx": 0, "ly": 22, "anchor": "middle", "attach": "c" },
    { "id": "b-calisma", "x": 330, "y": 84, "label": "Çalışma odası", "lx": 0, "ly": 22, "anchor": "middle", "attach": "b" },
    { "id": "kafe", "x": 322, "y": 147, "label": "Kafe", "lx": 0, "ly": 21, "anchor": "middle", "attach": "kafe" },
    { "id": "a-calisma", "x": 322, "y": 200, "label": "Çalışma odası", "lx": 0, "ly": 22, "anchor": "middle", "attach": "a" },
    { "id": "a-bahce", "x": 300, "y": 270, "label": "A Bahçesi", "lx": 13, "ly": 4, "anchor": "start", "attach": "bahce" }
  ],
  "gate": { "x": 230, "y": 318 }
};
