import { Scene, GameObject, Body, Component } from '../engine/index.js';
import { Dialog } from './dialog.js';
import { TopDownPlayer } from './topdown.js';
import { S, CL } from './state.js';
import { beepWin, beepFail } from '../audio.js';

// Локація N-го рівня малюється сірим + тими кольорами, які єдиноріг уже повернув.

class TableComp extends Component {
  draw(ctx) {
    ctx.fillStyle = CL(3);
    for (const [ax, ay] of [[-12, 1], [12, 1], [0, -8], [0, 9]]) {   // стільці
      ctx.beginPath(); ctx.arc(ax, ay, 2.6, 0, 7); ctx.fill();
      ctx.fillRect(ax - 2.6, ay - 3.4, 5.2, 2);
    }
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, 7);
    ctx.fillStyle = CL(4); ctx.fill();
    ctx.strokeStyle = CL(6); ctx.lineWidth = .6; ctx.stroke();
    ctx.fillStyle = CL(8); ctx.fillRect(-3.5, -2.5, 2, 3.5);         // склянка
  }
}

class NpcComp extends Component {
  constructor(d) {
    super();
    this.data = d;
    // varied body from name hash — thin/wide/tall
    let h = 0; for (const c of d.name) h = (h * 31 + c.charCodeAt(0)) & 0xff;
    this.bw = 6 + (h & 3);        // body width  6–9
    this.bh = 5 + ((h >> 2) & 3); // body height 5–8
    this.hw = 3 + ((h >> 4) & 1); // head width  3–4
  }
  draw(ctx) {
    const { bw, bh, hw } = this;
    ctx.fillStyle = 'rgba(0,0,0,.6)';                                // тінь під фігурою
    ctx.beginPath(); ctx.ellipse(0, bh / 2 + 3, bw / 2 + 2, 2.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = CL(3);
    ctx.fillRect(-bw/2, bh/2, hw-1, 3); ctx.fillRect(bw/2-hw+1, bh/2, hw-1, 3);   // ноги
    ctx.fillStyle = CL(5);
    ctx.fillRect(-bw/2, -bh/2, bw, bh);                              // тулуб
    ctx.fillRect(-bw/2 - 2, -bh/2 + 1, 2, bh - 2); ctx.fillRect(bw/2, -bh/2 + 1, 2, bh - 2);
    ctx.fillStyle = CL(6);
    ctx.fillRect(-hw/2, -bh/2 - hw - 1, hw, hw);                     // голова
  }
}

/** Decor — статичне тло рівня (layer -1, малюється ПІД об'єктами сцени). */
class Decor extends Component {
  constructor(n) { super(); this.n = n; }
  draw(ctx) {
    const F = (c, x, y, w, h) => { ctx.fillStyle = CL(c); ctx.fillRect(x, y, w, h); };
    const K = (c, x, y, w, h) => { ctx.strokeStyle = CL(c); ctx.strokeRect(x, y, w, h); };
    const C = (c, x, y, r, f) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = ctx.strokeStyle = CL(c); f ? ctx.fill() : ctx.stroke();
    };
    const L = (c, x, y, X, Y) => {
      ctx.strokeStyle = CL(c); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X, Y); ctx.stroke();
    };
    const RM = (x, y, w, h, f, s) => {                               // підлога + стіни 2px
      F(f, x, y, w, h);
      F(s, x, y, w, 2); F(s, x, y + h - 2, w, 2); F(s, x, y, 2, h); F(s, x + w - 2, y, 2, h);
    };
    const AL = a => { ctx.globalAlpha = a; };                        // прозорість
    ctx.lineWidth = .5;
    const n = this.n;

    if (n === 1) {
      // ── 1. BAR ── жодного кольору: тільки широкий діапазон сірого
      F(1, 4, 4, 232, 142);
      for (let y = 32; y < 146; y += 9) L(2, 4, y, 236, y);          // дошки підлоги
      F(2, 20, 0, 200, 8);                                           // полиця з пляшками
      for (let i = 0; i < 33; i++) {
        const x = 22 + i * 6, b = 4 + i * 7 % 3;
        F(i % 3 ? 5 : 7, x, 8 - b, 3, b); F(8, x + 1, 6 - b, 1, 2);
      }
      F(4, 20, 7, 200, 1);
      F(3, 20, 8, 200, 18); F(2, 22, 10, 196, 11);                   // стійка
      F(6, 20, 22, 200, 4); F(8, 20, 22, 200, 1);
      for (let i = 0; i < 8; i++) { C(1, 32 + i * 24, 35, 4.2, 1); C(5, 32 + i * 24, 33.6, 3, 1); }
      F(2, 158, 44, 66, 46); K(6, 158, 44, 66, 46); F(4, 158, 88, 66, 3);   // сцена
      AL(.07); F(9, 166, 46, 50, 42); AL(1);                         // пляма прожектора
      for (const x of [162, 212]) { F(4, x, 50, 10, 15); C(6, x + 5, 55, 3.2, 0); }
      L(7, 186, 80, 186, 62); C(8, 186, 61, 1.8, 1);                 // мікрофон
      F(0, 100, 140, 34, 6); F(6, 99, 138, 3, 8); F(6, 132, 138, 3, 8);     // вхід
      F(2, 102, 131, 30, 7);
      F(3, 6, 92, 12, 21); F(5, 7, 95, 10, 8); C(6, 12, 107, 2.6, 0);       // музавтомат
      for (const y of [102, 124]) {                                  // кабінки
        F(3, 178, y, 46, 6); F(3, 178, y + 12, 46, 6);
        F(5, 178, y, 46, 1.5); F(5, 178, y + 12, 46, 1.5);
        F(4, 186, y + 7, 30, 4); F(4, 176, y, 2, 18); F(4, 224, y, 2, 18);
      }
    } else if (n === 2) {
      // ── 2. MOTEL ── + ЧЕРВОНИЙ
      F(0, 4, 4, 232, 142);
      F(3, 20, 8, 200, 18); F(5, 20, 24, 200, 2);                    // рецепція
      for (const kx of [30, 156]) {                                  // дошки з ключами
        K(5, kx, 10, 54, 9);
        for (let i = 0; i < 6; i++) { F(5, kx + 4 + i * 8, 11, 3, 3); F(6, kx + 4 + i * 8, 14, 3, 4); }
      }
      F(4, 90, 11, 14, 11); F(6, 91, 12, 12, 4);                     // касовий апарат
      F(3, 138, 12, 16, 9); K(5, 138, 12, 16, 9);                    // журнал
      C(10, 110, 19, 2.4, 1); F(6, 107, 21.5, 6, 1.4);               // дзвінок
      AL(.25); F(10, 188, 0, 32, 8); AL(1); F(10, 190, 2, 28, 3);    // неон VACANCY
      for (const x of [20, 136]) {                                   // номери
        RM(x, 34, 84, 44, 2, 6);
        F(2, x + 35, 76, 16, 2); F(10, x + 35, 78, 16, 1);           // прохід + лампа
        F(5, x + 12, 34, 22, 2); F(5, x + 50, 34, 22, 2);            // вікна
        F(5, x + 8, 38, 34, 18); F(3, x + 10, 40, 30, 14); F(7, x + 11, 41, 9, 12);
        F(10, x + 22, 40, 17, 14);                                   // червона ковдра
        F(4, x + 8, 58, 9, 8); C(7, x + 12, 62, 2, 1);               // тумба + лампа
        F(4, x + 60, 38, 9, 20); F(0, x + 61, 42, 7, 10); K(6, x + 61, 42, 7, 10);
        RM(x + 48, 62, 34, 16, 1, 5); F(2, x + 60, 62, 8, 2);        // санвузол
        F(6, x + 52, 66, 11, 8); C(6, x + 74, 69, 2.6, 1);
      }
      RM(104, 34, 32, 44, 1, 5);                                     // сходи
      for (let i = 0; i < 8; i++) F(i % 2 ? 4 : 2, 106, 37 + i * 5, 28, 5);
      F(2, 20, 78, 200, 18);                                         // коридор
      AL(.3); F(10, 56, 82, 128, 10); AL(1); F(10, 56, 82, 128, 1); F(10, 56, 91, 128, 1);
      F(10, 22, 84, 7, 4); F(10, 211, 84, 7, 4);                     // EXIT
      for (const x of [55, 171]) F(5, x, 79, 10, 3);                 // номерки
      RM(20, 96, 84, 44, 1, 6); RM(136, 96, 84, 44, 1, 6);           // пральня + котельня
      for (let i = 0; i < 3; i++) {
        const x = 26 + i * 21;
        F(4, x, 100, 18, 16);
        C(0, x + 9, 109, 5, 1); C(7, x + 9, 109, 5, 0); F(10, x + 3, 102, 3, 2);
      }
      F(4, 88, 100, 13, 34); F(5, 88, 100, 13, 2);                   // стіл
      F(4, 144, 100, 19, 30);                                        // бойлер
      C(7, 153, 106, 5.6, 0); L(10, 153, 106, 156, 102);             // манометр
      for (const y of [106, 113]) L(5, 138, y, 218, y);              // труби
      L(5, 200, 98, 200, 113); C(10, 200, 110, 3.4, 0);              // вентиль
      F(4, 190, 120, 26, 12); F(6, 192, 122, 7, 8);
    } else if (n === 3) {
      // ── 3. GAS STATION ── + ПОМАРАНЧЕВИЙ
      F(1, 4, 4, 232, 142);
      for (let y = 46; y < 146; y += 18) L(2, 4, y, 236, y);         // шви асфальту
      F(3, 20, 8, 200, 18); F(4, 20, 8, 200, 3);                     // навіс
      F(11, 20, 22, 200, 4);
      F(0, 28, 11, 38, 9); K(11, 28, 11, 38, 9);                     // табло цін
      for (let i = 0; i < 3; i++) { F(6, 31, 12.5 + i * 2.5, 14, 1.6); F(11, 49, 12.5 + i * 2.5, 14, 1.6); }
      C(10, 196, 16, 6, 1); C(3, 196, 16, 3.4, 1); C(11, 196, 16, 6, 0);
      for (const x of [100, 180]) { F(5, x, 26, 5, 14); F(2, x - 1, 40, 7, 2); }
      F(6, 88, 38, 82, 22); F(3, 90, 40, 78, 18); F(2, 92, 42, 74, 14);     // острівець
      for (const e of [88, 164]) for (let i = 0; i < 3; i++) F(11, e, 40 + i * 7, 6, 3);
      for (const x of [96, 144]) {                                   // колонки
        F(2, x, 30, 14, 18); F(10, x + 1, 31, 12, 8);
        F(0, x + 3, 33, 8, 4); F(11, x + 3.5, 33.5, 7, 3);
        F(2, x + 4, 41, 6, 7); F(5, x + 4, 46, 6, 2);
        L(6, x + 14, 36, x + 19, 44); C(7, x + 19, 45, 1.8, 1);      // шланг
      }
      RM(14, 34, 68, 56, 2, 6);                                      // магазин
      F(4, 80, 38, 2, 18); F(4, 80, 62, 2, 12); F(11, 80, 38, 1, 18); F(11, 80, 62, 1, 12);
      F(2, 80, 56, 2, 6); F(10, 66, 36, 14, 3);                      // двері + вивіска
      for (let i = 0; i < 3; i++) { F(4, 20, 42 + i * 11, 22, 5); F(6, 20, 42 + i * 11, 22, 1.5); }
      F(4, 58, 44, 13, 34); F(6, 58, 44, 13, 2);                     // прилавок
      F(6, 60, 48, 9, 6); F(11, 61, 49, 7, 2); F(10, 16, 82, 4, 6);
      for (let i = 0; i < 2; i++) {                                  // торгові автомати
        const x = 18 + i * 14;
        F(4, x, 96, 12, 18);
        F(i ? 11 : 10, x + 1.5, 98, 9, 6); F(0, x + 1.5, 105, 9, 7); F(7, x + 2, 111, 3, 1.5);
      }
      for (let i = 0; i < 3; i++) L(4, 22 + i * 22, 122, 22 + i * 22, 142);
      L(4, 22, 122, 66, 122);
      F(3, 186, 44, 6, 7); F(3, 212, 44, 6, 7); F(3, 186, 66, 6, 7); F(3, 212, 66, 6, 7);
      F(4, 188, 40, 28, 38); K(6, 188, 40, 28, 38);                  // машина Селлі
      F(1, 191, 50, 22, 17); F(5, 192, 44, 20, 5); F(5, 192, 70, 20, 5);
      F(9, 190, 40, 5, 3); F(9, 209, 40, 5, 3); F(10, 190, 75, 5, 3); F(10, 209, 75, 5, 3);
      L(4, 182, 38, 182, 80); L(4, 222, 38, 222, 80);
      C(6, 138, 66, 2.4, 1); C(6, 138, 78, 2.4, 1);                  // мотоцикл Лео
      F(6, 137, 68, 2, 10); F(10, 135, 70, 6, 4); F(7, 134, 67, 8, 1.5);
      for (let i = 0; i < 8; i++) F(4, 96 + i * 14, 90, 8, 1.5);     // розмітка
      RM(128, 98, 98, 44, 2, 6);                                     // гараж
      F(0, 150, 98, 54, 2);
      for (let i = 0; i < 4; i++) L(11, 150, 101 + i * 2.6, 204, 101 + i * 2.6);
      F(3, 136, 114, 36, 24); F(5, 140, 119, 28, 13);
      F(1, 143, 121, 22, 9);
      for (const x of [133, 173]) { F(7, x, 116, 3, 3); F(7, x, 133, 3, 3); }
      AL(.55); C(0, 152, 137, 6, 1); AL(1);
      F(4, 206, 112, 16, 24); F(6, 206, 112, 16, 2);                 // стелаж з інструментом
      for (let i = 0; i < 4; i++) F(7, 208 + i * 4, 115, 2, 9);
    } else if (n === 4) {
      // ── 4. BRIDGE ── + ЖОВТИЙ (розмітка), помаранчеві ліхтарі, червоний маяк
      F(2, 4, 4, 232, 142);                                          // береги
      F(0, 4, 58, 232, 44);                                          // річка
      for (let i = 0; i < 22; i++) {                                 // брижі на воді
        const y = 61 + (i % 8) * 5, x = 6 + (i * 83) % 206;
        L(i % 3 ? 1 : 2, x, y, x + 18, y);
      }
      F(3, 96, 4, 48, 142);                                          // настил мосту
      F(6, 96, 4, 3, 142); F(6, 141, 4, 3, 142);                     // поручні
      for (let i = 0; i < 12; i++) F(12, 118, 8 + i * 12, 2, 7);     // жовта осьова
      for (let i = 0; i < 7; i++) {                                  // ферми над водою
        L(5, 99, 54 + i * 7, 141, 61 + i * 7); L(5, 141, 54 + i * 7, 99, 61 + i * 7);
      }
      F(4, 96, 54, 48, 3); F(4, 96, 101, 48, 3);                     // краї прольоту
      for (const y of [30, 76, 122]) {                               // ліхтарі
        for (const x of [92, 146]) { F(5, x, y, 4, 7); AL(.08); C(11, x + 2, y + 8, 6, 1); AL(1); }
      }
      RM(58, 22, 34, 38, 2, 6);                                      // будка доглядача
      F(1, 62, 26, 26, 10); F(11, 62, 26, 26, 2); F(4, 62, 42, 18, 9);
      F(4, 88, 38, 4, 8);
      RM(148, 104, 34, 34, 2, 6);                                    // будка мита
      F(1, 152, 108, 26, 8); F(11, 152, 108, 26, 2); F(4, 152, 122, 18, 10);
      F(4, 144, 118, 4, 8);
      RM(190, 14, 40, 38, 1, 6);                                     // сигнальна вежа
      L(5, 192, 16, 228, 50); L(5, 228, 16, 192, 50);
      C(10, 210, 33, 4.5, 1); AL(.12); C(10, 210, 33, 9, 1); AL(1);
      F(5, 208, 46, 4, 6);
      for (let i = 0; i < 6; i++) F(i % 2 ? 10 : 9, 96 + i * 8, 110, 8, 3);   // шлагбаум
      F(6, 94, 106, 3, 11);
      F(4, 36, 104, 30, 11); F(2, 40, 106, 22, 7);                   // човен Міка
      C(11, 62, 109, 2, 1); AL(.1); C(11, 62, 109, 5, 1); AL(1);
      F(4, 104, 14, 32, 26);                                         // машина Сонi
      F(1, 107, 20, 26, 12); F(9, 105, 14, 5, 2); F(9, 130, 14, 5, 2);
      F(10, 105, 38, 5, 2); F(10, 130, 38, 5, 2);
      F(5, 143, 62, 3, 9);                                           // липкий слід на поручні
    } else if (n === 5) {
      // ── 5. DINER ── + ЗЕЛЕНИЙ (табличка EXIT), жовтий вініл, червоний неон
      F(1, 4, 4, 232, 142);
      for (let i = 0; i < 17; i++) for (let j = 0; j < 6; j++)       // шахова підлога
        F((i + j) % 2 ? 2 : 4, 6 + i * 14, 28 + j * 13, 14, 13);
      F(3, 20, 8, 200, 18); F(2, 22, 10, 196, 10);                   // стійка
      F(7, 20, 22, 200, 4); F(9, 20, 22, 200, 1);
      F(4, 30, 10, 16, 10); F(10, 31, 11, 14, 3);                    // кавоварка
      for (let i = 0; i < 8; i++) { C(1, 34 + i * 24, 35, 4.4, 1); C(10, 34 + i * 24, 34, 3, 1); }
      AL(.28); F(10, 150, 0, 60, 8); AL(1); F(10, 154, 2, 52, 3);    // неон OPEN
      for (const y of [46, 74]) for (const x of [10, 190]) {         // кабінки біля вікон
        F(4, x, y, 40, 6); F(12, x, y, 40, 2);
        F(4, x, y + 16, 40, 6); F(12, x, y + 16, 40, 2);
        F(5, x + 6, y + 7, 28, 8); K(7, x + 6, y + 7, 28, 8);
      }
      RM(4, 100, 88, 42, 2, 6);                                      // кухня
      F(2, 60, 100, 20, 2); F(13, 60, 98, 20, 2);                    // EXIT над проходом
      F(4, 10, 106, 26, 12);                                         // плита
      for (let i = 0; i < 4; i++) C(11, 16 + (i % 2) * 14, 109 + (i >> 1) * 6, 2.4, 0);
      F(5, 62, 104, 26, 32);                                         // холодильна камера
      F(7, 64, 118, 3, 6); AL(.1); F(9, 64, 106, 22, 28); AL(1);
      F(2, 46, 138, 24, 4); F(6, 46, 136, 24, 2);                    // службові двері
    } else if (n === 6) {
      // ── 6. FOREST ── + СИНІЙ (струмок), зелені крони, помаранчеве вікно
      F(0, 4, 4, 232, 142);
      for (let i = 0; i < 5; i++) {                                  // струмок
        L(14, 8 + i * 46, 96 + (i % 2) * 8, 54 + i * 46, 104 - (i % 2) * 8);
      }
      L(4, 20, 140, 90, 40); L(4, 90, 40, 150, 30);                  // стежки
      L(4, 150, 30, 210, 60); L(4, 120, 145, 120, 60);
      for (let i = 0; i < 46; i++) {                                 // дерева
        const x = 8 + (i * i * 13 + i * 89) % 222, y = 8 + (i * i * 7 + i * 61) % 132, r = 3 + i % 3;
        C(0, x + 1, y + 2, r, 1);                                     // тінь крони
        C(i % 3 ? 2 : 3, x, y, r, 1);                                 // темна крона
        if (!(i % 4)) { AL(.4); C(13, x - .6, y - .8, r * .7, 1); AL(1); }
      }
      RM(166, 88, 52, 44, 2, 6);                                     // хатина Гаса
      F(11, 172, 92, 12, 8); AL(.1); C(11, 178, 96, 7, 1); AL(1);
      RM(28, 24, 40, 40, 1, 6);                                      // релейна вежа
      L(5, 30, 26, 66, 62); L(5, 66, 26, 30, 62);
      F(4, 40, 40, 16, 12);                                          // нижній люк
      C(10, 48, 20, 3, 1); AL(.11); C(10, 48, 20, 7, 1); AL(1);
      F(5, 92, 12, 3, 12); F(5, 108, 12, 3, 12);                     // пожежна вишка
      F(4, 88, 4, 27, 12); F(1, 91, 7, 21, 6);
      L(5, 92, 18, 108, 24); L(5, 108, 18, 92, 24);
      F(3, 70, 56, 14, 10); F(5, 70, 56, 14, 2);                     // металева скриня біля вежі
    } else {
      // ── 7. POLICE ── + ФІОЛЕТОВИЙ; жовта стрічка, червоно-сині вогні
      F(1, 4, 4, 232, 142);
      F(3, 20, 8, 200, 18); F(5, 20, 24, 200, 2);                    // чергова частина
      F(4, 40, 11, 30, 11); F(6, 41, 12, 28, 3);                     // журнал
      C(10, 62, 17, 3, 1); C(14, 70, 17, 3, 1);                      // проблисковий маяк
      AL(.16); C(10, 62, 17, 7, 1); C(14, 70, 17, 7, 1); AL(1);
      RM(4, 34, 74, 52, 2, 6);                                       // кабінет шефа
      F(2, 40, 84, 16, 2);
      F(4, 12, 44, 34, 16); F(6, 12, 44, 34, 2); F(1, 18, 48, 14, 8);   // стіл шефа
      RM(86, 34, 74, 52, 2, 6);                                      // загальний зал
      F(2, 118, 84, 16, 2);
      for (let i = 0; i < 3; i++) {                                  // столи оперативників
        const x = 92 + (i % 2) * 34, y = 42 + (i >> 1) * 24;
        F(4, x, y, 28, 14); F(6, x, y, 28, 2); F(1, x + 4, y + 4, 12, 7);
        C(5, x + 24, y + 18, 3, 0);
      }
      RM(168, 34, 64, 52, 2, 6);                                     // камера тримання
      for (let i = 0; i < 9; i++) F(7, 172 + i * 6.6, 34, 2, 52);    // ґрати
      F(4, 210, 60, 18, 20); F(6, 210, 60, 18, 2);
      F(2, 4, 88, 232, 18);                                          // коридор
      RM(120, 108, 112, 34, 2, 6);                                   // кімната речдоків
      F(2, 150, 108, 22, 2);
      F(12, 146, 108, 30, 2); F(12, 146, 112, 30, 2);                // жовта стрічка на вході
      for (let i = 0; i < 4; i++) {                                  // стелажі з коробками
        F(4, 126 + i * 21, 116, 17, 22); F(6, 126 + i * 21, 116, 17, 2);
        F(i === 2 ? 16 : 5, 128 + i * 21, 120, 13, 7);
      }
      K(15, 168, 118, 17, 12);                                       // контейнер 7 — зламана пломба
      F(10, 176, 116, 2, 5);
      F(4, 4, 108, 40, 34); F(6, 4, 108, 40, 2);                     // шафки
      for (let i = 0; i < 4; i++) F(6, 8 + i * 9, 112, 2, 26);
    }
  }
}
// ── All 7 levels ─────────────────────────────────────────────────────────────
// NPC: { name, thief?, tree }  |  tree nodes: 's' = start, rest single-char

// компактний білдер дерева діалогу: вітання -> 2 гілки -> спільний хвіст
const _L=(n,tf,g,q1,a1,q2,a2,q3,a3,q4,a4)=>({name:n,...(tf&&{thief:true}),tree:{s:{t:g,o:[{t:q1,n:'a'},{t:q2,n:'b'}]},a:{t:a1,o:[{t:q3,n:'c'}]},b:{t:a2,o:[{t:q3,n:'c'}]},c:{t:a3,o:[{t:q4,n:'d'}]},d:{t:a4,o:[{t:'OK.',n:'END'}]}}});

export const LEVELS = [

  // 1 — BAR
  { num: 1, title: 'BAR', npcs: [
    _L('Tom',0,"Evening. Can I help you?",
      "Where were you when it disappeared?",
      "Behind the counter, cleaning glasses. I turned round and it was gone.",
      "Who else was in the bar?",
      "Lily served drinks, Jazz played on stage, Bruce watched the door, Walter sat at the counter.",
      "Did anyone leave their place?",
      "Jazz left the stage for a minute. He said he needed something from the back room.",
      "Did you see him go in?",
      "No. I was talking to Walter just then."),
    _L('Lily',0,"I can't talk long. I have tables.",
      "Where were you when it went missing?",
      "Bringing drinks to the tables by the stage.",
      "Was anyone near the back room?",
      "Someone was moving there. I couldn't tell if it was Jazz or Bruce.",
      "Did Jazz leave the stage?",
      "Yes, and he carried something. A case or a bottle, I'm not sure.",
      "What about Bruce?",
      "He usually stays by the door, but I didn't watch him all the time."),
    _L('Jazz',1,"I'm on a break. Make it quick.",
      "What were you doing?",
      "Playing my saxophone. I thought only about the music.",
      "Did you leave the stage?",
      "No. I was on that stage the whole time.",
      "Did anyone look strange?",
      "Bruce. Always nervous, always walking around instead of watching the door.",
      "Why him?",
      "He is the only one who can enter every room in this bar."),
    _L('Bruce',0,"I watched the front door all night.",
      "Where were you standing?",
      "At the front door, watching people come in.",
      "Did you leave your place?",
      "Once. I heard a noise near the back room and went to check.",
      "Did you see anyone there?",
      "Jazz. He was walking away from that door, back to the stage.",
      "Was he carrying anything?",
      "His black instrument case. He was in a hurry."),
    _L('Walter',0,"I'm just sitting here with my drink.",
      "Did Jazz do anything strange?",
      "He walked off the stage a couple of times.",
      "Where were you sitting?",
      "At the counter. I can see the whole room from here.",
      "Did you see Bruce leave the door?",
      "Once, right after the noise. He was away ten seconds. Too short to steal anything.",
      "Did you see who took it?",
      "No. But Jazz took his case off the stage while his saxophone was still there."),
  ]},

  // 2 — MOTEL
  { num: 2, title: 'MOTEL', npcs: [
    _L('Martha',0,"Another quiet night at the Frozen Pines. Or it was.",
      "Who else was awake?","Hank in the basement, Vince in Room 1, Chloe in Room 2, Rosa in the laundry.","Did anyone come in?","The lobby is connected to the staff hallway.","Do you trust your staff?","Mostly. But Hank needs money.","When did you notice the color was gone?","Around 10:45 PM."),
    _L('Rosa',0,"The laundry never ends, even at midnight.",
      "Was Hank with you?","No. I was alone from 10:00 to 11:00 PM.","What did you hear?","A heavy staff door closed loudly around 10:30 PM.","Did you see any guests?","No. The basement has no windows.","Did you see Hank come down?","I never saw him in the basement."),
    _L('Hank',1,"This place breaks down without me. Boiler, pipes, everything.",
      "Did you go upstairs?","No, I never left the basement.","Did you see anything strange?","Yes, Vince. Walking quietly around the lobby at 10:30 PM.","Who took the color?","Vince, for sure. He looks like a thief.","Can anyone confirm you were here?","Rosa was working. Ask her."),
    _L('Vince',0,"You don't look like you want a room. What is it?",
      "Could you see the lobby?","Yes, the big lobby window was right in front of me.","Did you go inside?","No. I never went in.","Did you see anyone inside?","I saw Hank walking out with a big heavy bag.","What time was that?","Around 10:30 or 10:45. I'm not sure."),
    _L('Chloe',0,"Finally. I have been awake for over an hour.",
      "Did you hear anything?","Something heavy fell in the lobby. It woke me up.","Did you look outside?","Yes. I saw Vince in the car park, smoking.","Did Vince go inside?","No, he stayed outside the whole time.","What time did you hear the noise?","Late, around 10:30."),
  ]},

  // 3 — Gas Station (stolen: yellow; thief: Rusty)
  { num: 3, title: 'GAS STATION', npcs: [
    _L('Earl',0,"Evening. Is something wrong?",
      "Where were you when it went missing?",
      "In the shop, counting the money.",
      "Did you see who took it?",
      "No. I can't see the pumps from my seat.",
      "Did you hear anything strange?",
      "The garage door made a loud noise. It only does that when someone opens it.",
      "Who was in the garage?",
      "Only Rusty. He was repairing an engine late."),
    _L('Sally',0,"I was trying to sleep in my car.",
      "What happened?",
      "I was asleep in the car. A loud noise woke me up.",
      "Did you see anyone running?",
      "I lost my glasses, so everything was a blur. A man in a dark shiny jacket ran past.",
      "Are you sure it was leather?",
      "It was dark and it shone. It must have been Leo over there.",
      "Was he carrying anything?",
      "Something in his hand. Without my glasses I couldn't see what."),
    _L('Leo',0,"Just filling my tank. Nothing else.",
      "Where were you?",
      "At the pump, filling my motorcycle.",
      "Did you run past Sally's car?",
      "No. And I have no leather jacket. This is a clean cloth vest.",
      "Did you see the thief?",
      "A man in dark work clothes with oil on them, moving quietly past the pumps.",
      "Did he leave anything?",
      "He dropped a heavy metal wrench on the ground while he ran."),
    _L('Dexter',0,"I'm just having a snack here.",
      "Where were you standing?",
      "By the vending machines, eating a sandwich.",
      "Did Leo do anything?",
      "No. Leo stood by his motorcycle the whole time.",
      "Anyone else?",
      "Rusty came out of the garage and looked around nervously.",
      "Was he carrying anything?",
      "A big wrench, right there in his hand."),
    _L('Rusty',1,"I was in the garage all night. A long job.",
      "Where were you when it was taken?",
      "In the garage with a broken engine. I never left it.",
      "Earl heard the garage door open.",
      "Probably the wind. I didn't go outside once.",
      "Did you drop a wrench by the pumps?",
      "No. All my tools are right here. I don't know what you mean.",
      "Then who took it?",
      "Leo, probably. He looks like a thief to me."),
  ]},

  // 4 — BRIDGE (вкрадено зелений; злодій — Hugo Crane)
  // Г'юго бреше, що не виходив; підставний — Мік; Сонія помиляється в тумані;
  // Волт знімає з Міка підозру; Айріс руйнує алібі про фарбу.
  { num: 4, title: 'BRIDGE', npcs: [
    _L('Hugo Crane',1,"The bridge is closed. Workers only.",
      "Where were you all night?",
      "In my hut by the gate. All night. I never went outside.",
      "The east gate record says it opened at 2 AM.",
      "The wind. That lock is older than me.",
      "There is fresh paint on your sleeve.",
      "I painted the safety rails yesterday. Normal work.",
      "Then who took it?",
      "The fisherman. Mick is under my bridge every night and nobody checks him."),
    _L('Mick Dell',0,"Fishing all night, like always.",
      "Did Hugo leave his hut?",
      "Twice. Around midnight, and again close to two.",
      "Where did he go?",
      "To the signal tower on the far bank. He has the only key.",
      "Was he carrying anything?",
      "Something wrapped in cloth. He went up with it and came back with empty hands.",
      "Hugo says you are the thief.",
      "My lamp was on all night. Walt can see my boat from the toll gate."),
    _L('Sonia Mace',0,"I crossed at 2:15. The gate was open, but it should have been locked.",
      "Did you see anyone?",
      "A dark figure climbing down to the water. I thought it was the fisherman.",
      "How well did you see them?",
      "Not well. Thick fog, and I was driving. I only saw a coat.",
      "What about the keeper's hut?",
      "Dark inside. Hugo was there, but he turned his face away when I slowed down.",
      "Is the hut ever dark?",
      "Never. There is a light every night. I have crossed here for six years."),
    _L('Walt Vane',0,"Toll gate. I see everyone who crosses.",
      "Was Mick in his boat all night?",
      "His lamp was on from evening to morning. He never left the water.",
      "And Hugo?",
      "His hut was dark from two until twenty past. That never happens.",
      "Did you see him on the bridge?",
      "He walked to the far end with something. He didn't come back that way.",
      "Did you see anything on the rail?",
      "A sticky mark on the east rail. It was still wet when I touched it this morning."),
    _L('Iris Cole',0,"I check this bridge every morning. Today something was wrong.",
      "What did you find?",
      "A sticky mark on the tower door. Only the keeper has that key.",
      "Hugo says he painted the rails.",
      "Then show me one. I walked the whole bridge and found no new paint.",
      "Could the paint be old?",
      "It was still wet when he shook my hand at seven. Old paint dries by morning.",
      "So he lied to me.",
      "He never lied to me before. That is what worries me."),
  ]},

  // 5 — DINER (вкрадено синій; злодій — Peg Flynn)
  // Пег бреше про час і про пиріг; підставний — Отто; Френк помиляється під дощем;
  // Віра знімає з Отто підозру; Кесс доводить, що пирога не існувало.
  { num: 5, title: 'DINER', npcs: [
    _L('Peg Flynn',1,"The kitchen is closed. Order at the counter.",
      "Were you here after closing time?",
      "I left at eleven. Vera closed up without me.",
      "There is a stain on your apron.",
      "Berry jam. We had a special pie last night.",
      "There is no pie on the menu.",
      "It's not on the menu. Only for regular guests. You wouldn't know.",
      "Then who took it?",
      "That homeless man by the window. Otto sits there every night and never orders anything."),
    _L('Vera Holt',0,"The corner table is mine after work. I saw the whole night.",
      "Who closed the diner?",
      "I did, at two. Peg was still in the kitchen at half past one.",
      "Peg says she left at eleven.",
      "Then Peg is lying. I saw her leave by the back door at two with a box.",
      "What was in it?",
      "Light came through the gaps in the box. Cold light. Not a lamp.",
      "Could Otto get into the kitchen?",
      "He never left his table. I filled his coffee four times between midnight and two."),
    _L('Otto Black',0,"Window seat. The best view here, and it costs nothing.",
      "What did you see?",
      "Light from the kitchen vents about half past one. That was not light from a cooker.",
      "Was the cook still there?",
      "Peg was in there after midnight. The cold room door opened twice.",
      "Peg says you took it.",
      "I haven't been behind that counter in nine years. Ask Vera who poured my coffee.",
      "Did you see Peg leave?",
      "By the back door, about two, with a box. I thought it was the rubbish."),
    _L('Frank Lime',0,"Regular guests don't talk about each other. But this is different.",
      "Did you see anyone at the back door?",
      "A person in a long coat, about two. Otto wears a long coat.",
      "How sure are you?",
      "Not sure at all. Heavy rain, and I was across the road at the bus stop.",
      "Anything else that night?",
      "Peg was nervous from midday. She kept looking out of the back window.",
      "When did you leave?",
      "Midnight. Her car was still in the car park when I passed at two."),
    _L('Cass Wren',0,"Morning shift. I opened the cold room and something was wrong.",
      "Wrong how?",
      "Ice in a circle on the back wall. Food doesn't freeze in a circle.",
      "Who has a key to the cold room?",
      "Peg. Only Peg. I have asked for one for two years.",
      "She says the stain is berry jam.",
      "We had no berries for three weeks. I sign for every box myself.",
      "So there was no special pie.",
      "There was no pie at all."),
  ]},

  // 6 — FOREST (вкрадено індиго; злодій — Gus Thorn)
  // Гас бреше про сектор і фарбу; підставний — Рук; Нора чула, але не бачила;
  // Дрю знімає з Рука підозру; Ісла доводить, що бар'єри ніхто не фарбував.
  { num: 6, title: 'FOREST', npcs: [
    _L('Gus Thorn',1,"The trail is closed. Fire danger. You should go back.",
      "Where were you last night?",
      "In the east area, the whole shift. Nothing to report.",
      "The east record book is empty.",
      "The radio was down. I wrote my report by hand later.",
      "Footprints lead to your cabin.",
      "Trail paint. I painted the fences again yesterday afternoon.",
      "Who else was in the forest?",
      "That walker, Rook. No permit, and he is out here every night. Ask him why."),
    _L('Rook Pine',0,"I walk the east trail every night. Eleven years now.",
      "Was Gus on the east trail?",
      "No. The path is narrow. You can't pass a man without touching him.",
      "Then where was he?",
      "By the radio tower about one, going north to his own cabin.",
      "Gus says you took it.",
      "My head lamp was on the east trail all night. Drew watches it from the tower.",
      "Did you go near the tower?",
      "Never. The door is locked and I have no reason to go up."),
    _L('Nora Elm',0,"The birds went quiet after midnight. That always means something.",
      "What did you hear?",
      "Heavy steps in the north trees. A big man carrying something heavy.",
      "Could you see them?",
      "No. I sit in a small hut in the dark. I heard it and thought of the walker.",
      "Why the walker?",
      "Habit. He is the only person I meet there. But all boots sound the same.",
      "When did the birds calm down?",
      "At sunrise. Whatever scared them was gone by then."),
    _L('Drew Fern',0,"Fire tower. My job is to watch this forest in the dark.",
      "Could you see the east trail?",
      "Rook's head lamp, eleven to three. He never turned north.",
      "And the radio tower?",
      "A light at the bottom about one. A metal box on the ground, a man above it.",
      "Could you see who?",
      "A ranger coat. Rook wears a bag and a hood. It was not him.",
      "Anything strange in the book?",
      "Gus wrote last night in pencil. Every other note is in pen."),
    _L('Isla Birch',0,"Dawn shift. Four years here and I never saw this before.",
      "Saw what?",
      "A sticky mark on the lower door of the radio tower. Still wet at sunrise.",
      "Who can open that door?",
      "Rangers. That is the whole list, and one of them worked last night.",
      "Gus says he painted the fences.",
      "I walked past every fence on the north loop. Not one new mark.",
      "And his report?",
      "Pencil, and the times don't match the radio tape. He kept away from that tower."),
  ]},

  // 7 — POLICE (вкрадено фіолетовий; злодій — Chief Ward)
  // Ворд бреше про "плановий огляд"; підставний — Рів; Марш помилився в темному коридорі;
  // Коул і Данн знімають з Ріва підозру; Марш же й ламає версію про пломбу.
  { num: 7, title: 'POLICE', npcs: [
    _L('Chief Ward',1,"This floor is closed to visitors. What do you want?",
      "You entered the evidence room at midnight.",
      "A normal check. I may enter every room here.",
      "You haven't done a night check for two years.",
      "Then it was late. Is that your question?",
      "The seal on box seven is broken.",
      "It broke on the way here. That happens more often than people think.",
      "Who else had a key?",
      "Reeve. The new officer had an evidence key that week. Start there."),
    _L('Sgt. Dunn',0,"Front desk. Nobody reaches the evidence room without passing me.",
      "Who signed in last night?",
      "Chief Ward. In at 12:08, out at 1:30. I signed him in myself.",
      "Is that normal for him?",
      "He hasn't done a night check since I became a sergeant.",
      "What was he carrying out?",
      "A small black case with light at the edge. And no papers for it.",
      "Ward says Reeve had a key.",
      "Reeve gave that key back on Friday. It's in my book, signed and dated."),
    _L('Capt. Marsh',0,"I don't talk about senior officers. But I wrote a report.",
      "When did you last check box seven?",
      "Six in the evening. The seal was fine. I checked it myself.",
      "And this morning?",
      "Broken. I reported it and Ward told me to hold the report.",
      "Did you see anyone in the corridor?",
      "A young officer about one. Reeve, I thought. Far away, and the lights were low.",
      "Could you be wrong?",
      "Reeve and Cole are the same size in the same uniform. At that distance, easily."),
    _L('Off. Reeve',0,"The chief asked me not to talk about last night.",
      "That is exactly why I am asking.",
      "My evidence key went back to Dunn on Friday. It's in his book.",
      "Where were you at one?",
      "On a call across town. The radio tape has all of it.",
      "Did you see Ward?",
      "He came out of the evidence room with a closed case. He never looked at me.",
      "Was it written down?",
      "Nothing leaves that room without papers. There were none."),
    _L('Off. Cole',0,"Night shift. I heard it before I saw anything.",
      "Heard what?",
      "One person walking in the evidence corridor after midnight. One, not two.",
      "Are you sure it was one?",
      "That corridor echoes. Two people sound nothing like one.",
      "Marsh thinks he saw Reeve.",
      "Reeve was across town on a call from twelve to two. The tape shows it.",
      "So who was in the corridor?",
      "Ward signed in alone at 12:08, and out at 1:30."),
  ]},
];

// ── Generic level scene ───────────────────────────────────────────────────────
// позиції NPC на кожній локації, у порядку cfg.npcs
const POS = [
  [[158, 15], [78, 84], [190, 66], [86, 128], [80, 35]],      // BAR:    Tom Lily Jazz Bruce Walter
  [[120, 18], [56, 132], [176, 130], [48, 71], [164, 71]],    // MOTEL:  Martha Rosa Hank Vince Chloe
  [[52, 70], [174, 84], [124, 76], [52, 104], [192, 126]],    // GAS:    Earl Sally Leo Dexter Rusty
  [[75, 50], [50, 128], [120, 52], [165, 130], [210, 66]],    // BRIDGE: Hugo Mick Sonia Walt Iris
  [[24, 132], [120, 42], [166, 58], [70, 42], [54, 120]],     // DINER:  Peg Vera Otto Frank Cass
  [[196, 120], [140, 60], [62, 120], [100, 30], [48, 78]],    // FOREST: Gus Rook Nora Drew Isla
  [[30, 72], [120, 18], [214, 128], [60, 100], [142, 72]],    // POLICE: Ward Dunn Marsh Reeve Cole
];
const SPAWN = [[120, 132], [120, 88], [96, 128], [120, 130], [120, 60], [120, 130], [96, 96]];
// суцільна перешкода в центрі локації (стійка / навіс / міст); 0 = немає
const SOLID = [
  [20, 8, 200, 18], [20, 8, 200, 18], [20, 8, 200, 18],
  [58, 22, 34, 38], [20, 8, 200, 18], [166, 88, 52, 44], [20, 8, 200, 18],
];

export class LevelScene extends Scene {
  constructor(cfg, onWin, onLose) {
    super();
    this.cfg = cfg;
    this.onWin = onWin;
    this.onLose = onLose;
    this.dialog = null;
    this._player = null;
    this._nearNpc = null;
    this.bg = '#080808';
    this._build();
  }

  _build() {
    const n = this.cfg.num;
    this.camera.zoom = 3;
    const W = (x, y, w, h) => {
      const g = new GameObject(x, y); g.add(new Body(w, h, { kind: 'solid' })); this.add(g);
    };
    W(0, 0, 4, 150); W(236, 0, 4, 150); W(0, 0, 240, 4); W(0, 146, 240, 4);
    W(...SOLID[n - 1]);
    if (n === 4) { W(4, 58, 92, 44); W(144, 58, 92, 44); }   // вода обабіч мосту

    const d = new GameObject(0, 0);
    d.add(new Decor(n));
    d.layer = -1;                            // тло — під усіма об'єктами сцени
    this.add(d);

    if (n === 1) for (const [tx, ty] of [[46, 62], [104, 62], [46, 108], [104, 108]]) {
      const t = new GameObject(tx, ty); t.add(new TableComp()); this.add(t);
    }

    const pos = POS[n - 1] || POS[0];
    for (let i = 0; i < this.cfg.npcs.length; i++) {
      const g = new GameObject(pos[i][0], pos[i][1]);
      g.add(new NpcComp(this.cfg.npcs[i]));
      g.layer = 1;                           // над реквізитом
      this.add(g);
    }

    const sp = SPAWN[n - 1] || SPAWN[0];
    const pg = new GameObject(sp[0], sp[1]);
    pg.add(new Body(6, 6, { ox: -3, oy: -3 }));
    pg.add(new TopDownPlayer());
    this._player = pg;
    this.add(pg);
    this.camera.follow(pg, 10);
    this.camera.limit = { x: 0, y: 0, w: 240, h: 150 };
    this.camera.x = 120; this.camera.y = 75;
  }

  update(dt) {
    if (this.dialog) {
      this.dialog.handleKey();
      return;
    }
    super.update(dt);
    const px = this._player.x, py = this._player.y;
    let best = null, bestD = 35;
    for (const go of this.objects) {
      const n = go.comps.find(c => c instanceof NpcComp);
      if (!n) continue;
      const d = Math.hypot(go.x - px, go.y - py);
      if (d < bestD) { bestD = d; best = n; }
    }
    this._nearNpc = best;
  }

  interact() {
    if (!this._nearNpc || this.dialog) return;
    this.dialog = new Dialog(
      this._nearNpc.data,
      () => { this.dialog = null; },
      npc => this._accuse(npc),
    );
  }

  _accuse(npc) {
    this.dialog = null;
    if (npc.thief) { beepWin(); S.n++; this.onWin(); }
    else { beepFail(); this.onLose(); }
  }

  draw(ctx, w, h) {
    super.draw(ctx, w, h);
    ctx.save();
    this.camera.apply(ctx, w, h);

    ctx.font = '4px monospace'; ctx.textAlign = 'center';
    for (const go of this.objects) {
      const n = go.comps.find(c => c instanceof NpcComp);
      if (!n) continue;
      ctx.fillStyle = '#000'; ctx.fillText(n.data.name, go.x, go.y - 10.4);
      ctx.fillStyle = '#8a8a8a'; ctx.fillText(n.data.name, go.x, go.y - 11);
    }

    // unicorn (top-down) — color saturation grows with recovered colors
    const px = this._player.x, py = this._player.y;
    const td = this._player.comps.find(c => c.dx !== undefined); // TopDownPlayer
    const pdx = td ? td.dx : 0, pdy = td ? td.dy : 1;
    const angle = Math.atan2(pdy, pdx) + Math.PI / 2;
    const t = S.n / 7; // 0=BW, 1=full color
    const bodyC  = t < 0.01 ? '#c8c8d0' : `hsl(240,${t*60|0}%,${82-t*10|0}%)`;
    const headC  = t < 0.01 ? '#b8b8c4' : `hsl(240,${t*50|0}%,${75-t*8|0}%)`;
    const hornC  = t < 0.01 ? '#888'    : `hsl(45,${t*90|0}%,${50+t*20|0}%)`;
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.beginPath(); ctx.ellipse(0, 3, 4, 2, 0, 0, 7); ctx.fill();
    ctx.rotate(angle);
    ctx.beginPath(); ctx.ellipse(0, 1, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = bodyC; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -1.5, 2, 0, Math.PI * 2);
    ctx.fillStyle = headC; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-1.2, -2.8); ctx.lineTo(1.2, -2.8); ctx.closePath();
    ctx.fillStyle = hornC; ctx.fill();
    ctx.restore();

    ctx.fillStyle = CL(S.n ? 9 + S.n : 6);
    ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.cfg.title, 120, 2);
    ctx.restore();

    // HUD
    ctx.fillStyle = '#2a2a2a'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
    ctx.fillText('Level ' + this.cfg.num + '  \xb7  ' + this.cfg.title, 10, 20);
    if (this._nearNpc && !this.dialog) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(w / 2 - 120, h - 46, 240, 28);
      ctx.fillStyle = '#bbb'; ctx.font = '13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('[E]  Talk to ' + this._nearNpc.data.name, w / 2, h - 27);
    }
    if (this.dialog) this.dialog.draw(ctx, w, h);
  }
}
