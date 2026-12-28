// 구름 로스터리 — 카페 바리스타 게임.
// 손님이 카운터로 와서 음료를 주문한다. 아래 재료 버튼(또는 숫자키 1~8)으로 컵을 채우고
// 서빙(Space)하면 같은 음료를 주문한 손님에게 나간다. 손님이 기다리다 떠나면 하트를 잃는다.
#include "hyreal.h"

#include <cmath>
#include <cstdio>
#include <cstring>
#include <string>

using namespace hyreal;

namespace {

const float PI = 3.14159265f;

// 씬의 MainCamera와 같은 값 (말풍선을 손님 머리 위에 놓는 데 쓴다).
const float CAM_Y = 2.1f, CAM_Z = 3.3f, CAM_PITCH = -13.0f, CAM_FOV = 55.0f;

const char* FONT = "system-ui, 'Malgun Gothic', sans-serif";

// ---------------------------------------------------------------- 데이터

enum { SHOT = 1, WATER = 2, MILK = 4, ICE = 8, CARAMEL = 16, CHOCO = 32, WHIP = 64, MATCHA = 128 };

struct Ingredient {
  const char* name;
  const char* key;
  const char* color;
  int day;  // 이 날부터 쓸 수 있다
};
const int NING = 8;
const Ingredient INGS[NING] = {
    {"샷", "Digit1", "#3b2314", 1},     {"물", "Digit2", "#7cc4e8", 1},
    {"우유", "Digit3", "#fbf6ea", 1},   {"얼음", "Digit4", "#cfeeff", 1},
    {"카라멜", "Digit5", "#d18a2c", 2}, {"초코", "Digit6", "#5a3220", 3},
    {"휘핑", "Digit7", "#ffffff", 3},   {"말차", "Digit8", "#8fbf4d", 4},
};

struct Recipe {
  const char* name;
  int mask;
  int price;
  int day;
};
const Recipe RECIPES[] = {
    {"에스프레소", SHOT, 3000, 1},
    {"아메리카노", SHOT | WATER, 3500, 1},
    {"아이스 아메리카노", SHOT | WATER | ICE, 4000, 1},
    {"카페 라떼", SHOT | MILK, 4500, 1},
    {"아이스 라떼", SHOT | MILK | ICE, 5000, 2},
    {"카라멜 마키아토", SHOT | MILK | CARAMEL, 5500, 2},
    {"아이스 카라멜 마키아토", SHOT | MILK | CARAMEL | ICE, 6000, 2},
    {"카페 모카", SHOT | MILK | CHOCO | WHIP, 6000, 3},
    {"핫초코", MILK | CHOCO | WHIP, 5000, 3},
    {"말차 라떼", MATCHA | MILK, 5500, 4},
    {"아이스 말차 라떼", MATCHA | MILK | ICE, 6000, 4},
};
const int NREC = int(sizeof(RECIPES) / sizeof(RECIPES[0]));

// ---------------------------------------------------------------- 상태

enum State { TITLE, PLAY, DAY_END, GAME_OVER };
State state = TITLE;

const float DAY_LENGTH = 70.0f;
const int MAX_HEARTS = 5;

int day = 1, hearts = MAX_HEARTS, money = 0, combo = 0;
int dayServed = 0, dayLost = 0, daySales = 0, dayTips = 0;
float dayTime = 0, spawnTimer = 0;
int cup = 0;  // 지금 컵에 든 재료 (비트)

struct Customer {
  Entity e;
  bool active = false;
  int state = 0;  // 0 들어오는 중, 1 기다리는 중, 2 나가는 중
  int slot = -1;
  int recipe = 0;
  float patience = 0, maxPatience = 1;
  float x = 0, z = 0, tx = 0, tz = 0, yaw = 0, phase = 0;
  bool happy = false;
};
const int NCUST = 6;
Customer cust[NCUST];
const int NSLOT = 3;
const float SLOT_X[NSLOT] = {-1.9f, 0.0f, 1.9f};
const float SLOT_Z = 0.1f;
int slotOwner[NSLOT] = {-1, -1, -1};

// 컵
Entity cupRig, liq[7], ice[3], whipBase, whipTop, caramel;
enum { L_ESPRESSO, L_AMERICANO, L_LATTE, L_MOCHA, L_MILK, L_WATER, L_MATCHA };
float shownLevel = 0;
float flyT = -1, flyX = 0;  // 서빙한 컵이 손님에게 가는 중 (0~1). -1이면 아니다
int flyMask = 0;

// 떠오르는 글씨
struct Popup {
  char text[48];
  float x, y, t;
  const char* color;
};
Popup popups[8];
char toast[64] = "";
float toastT = 0;

// 화면 (디자인 px: 높이 1080 기준)
float S = 1, W = 1920, H = 1080, mx = 0, my = 0;
bool clicked = false;

// 키 (눌린 순간만)
const char* KEYS[] = {"Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Space", "KeyX", "Enter"};
const int NKEY = int(sizeof(KEYS) / sizeof(KEYS[0]));
enum { K_SPACE = 8, K_X = 9, K_ENTER = 10 };
bool keyWas[NKEY] = {}, keyHit[NKEY] = {};

// ---------------------------------------------------------------- 도우미

unsigned rngState = 2463534242u;
float rnd() {
  rngState = rngState * 1664525u + 1013904223u;
  return float((rngState >> 8) & 0xFFFFFF) / 16777216.0f;
}
int rndInt(int n) {
  int v = int(rnd() * float(n));
  return v >= n ? n - 1 : v;
}
float clampf(float v, float lo, float hi) { return v < lo ? lo : (v > hi ? hi : v); }
float lerp(float a, float b, float t) { return a + (b - a) * t; }

std::string won(int v) {
  char b[32];
  snprintf(b, sizeof(b), "%d", v);
  std::string s = b;
  for (int i = int(s.size()) - 3; i > 0; i -= 3) s.insert(size_t(i), ",");
  return "₩" + s;
}

const char* font(int weight, int px) {
  static char b[96];
  snprintf(b, sizeof(b), "%d %dpx %s", weight, px, FONT);
  return b;
}

void rrect(float x, float y, float w, float h, float r, const char* color) {
  ui::fillColor(color);
  ui::beginPath();
  ui::roundRect(x, y, w, h, r);
  ui::fill();
}
void circle(float x, float y, float r, const char* color) {
  ui::fillColor(color);
  ui::beginPath();
  ui::arc(x, y, r, 0, PI * 2);
  ui::fill();
}
void text(const char* s, float x, float y, int weight, int px, const char* color, ui::Align align = ui::Align::Left) {
  ui::font(font(weight, px));
  ui::fillColor(color);
  ui::textAlign(align);
  ui::textBaseline(ui::Baseline::Middle);
  ui::fillText(s, x, y);
}
bool inside(float x, float y, float w, float h) { return mx >= x && mx <= x + w && my >= y && my <= y + h; }

/// 큰 버튼 하나를 그리고, 눌렸으면 true.
bool button(float x, float y, float w, float h, const char* label, const char* color) {
  const bool hover = inside(x, y, w, h);
  ui::shadow("rgba(0,0,0,.35)", 14);
  rrect(x, y - (hover ? 3.0f : 0.0f), w, h, h / 2, color);
  ui::noShadow();
  text(label, x + w / 2, y + h / 2 - (hover ? 3.0f : 0.0f), 700, 32, "#ffffff", ui::Align::Center);
  return hover && clicked;
}

void popup(const char* s, float x, float y, const char* color) {
  int best = 0;
  for (int i = 0; i < 8; i++) {
    if (popups[i].t <= 0) { best = i; break; }
    if (popups[i].t < popups[best].t) best = i;
  }
  snprintf(popups[best].text, sizeof(popups[best].text), "%s", s);
  popups[best].x = x;
  popups[best].y = y;
  popups[best].t = 1.2f;
  popups[best].color = color;
}
void say(const char* s) {
  snprintf(toast, sizeof(toast), "%s", s);
  toastT = 1.6f;
}

/// 월드의 점이 화면(디자인 px)의 어디에 보이는가.
bool project(Vec3 p, float& sx, float& sy) {
  const float pitch = CAM_PITCH * PI / 180.0f;
  const float dx = p.x, dy = p.y - CAM_Y, dz = p.z - CAM_Z;
  const float depth = dy * sinf(pitch) - dz * cosf(pitch);
  if (depth < 0.1f) return false;
  const float up = dy * cosf(pitch) + dz * sinf(pitch);
  const float t = tanf(CAM_FOV * PI / 360.0f);
  const float vh = height();
  sx = (width() / 2 + dx / (depth * t) * vh / 2) / S;
  sy = (vh / 2 - up / (depth * t) * vh / 2) / S;
  return true;
}

int recipeFor(int mask) {
  for (int i = 0; i < NREC; i++)
    if (RECIPES[i].mask == mask) return i;
  return -1;
}

// ---------------------------------------------------------------- 게임 진행

void clearCustomers() {
  for (int i = 0; i < NCUST; i++) cust[i].active = false;
  for (int i = 0; i < NSLOT; i++) slotOwner[i] = -1;
}

void beginDay() {
  state = PLAY;
  dayTime = 0;
  spawnTimer = 1.0f;
  dayServed = dayLost = daySales = dayTips = 0;
  combo = 0;
  cup = 0;
  flyT = -1;
  clearCustomers();
}

void newGame() {
  day = 1;
  hearts = MAX_HEARTS;
  money = 0;
  beginDay();
}

void spawnCustomer() {
  int free[NSLOT], nfree = 0;
  for (int i = 0; i < NSLOT; i++)
    if (slotOwner[i] < 0) free[nfree++] = i;
  if (!nfree) return;
  int idle[NCUST], nidle = 0;
  for (int i = 0; i < NCUST; i++)
    if (!cust[i].active) idle[nidle++] = i;
  if (!nidle) return;
  int menu[NREC], nmenu = 0;
  for (int i = 0; i < NREC; i++)
    if (RECIPES[i].day <= day) menu[nmenu++] = i;

  const int slot = free[rndInt(nfree)];
  const int id = idle[rndInt(nidle)];
  Customer& c = cust[id];
  c.active = true;
  c.state = 0;
  c.slot = slot;
  c.recipe = menu[rndInt(nmenu)];
  int parts = 0;
  for (int b = 0; b < NING; b++)
    if (RECIPES[c.recipe].mask & (1 << b)) parts++;
  float base = 30.0f - float(day) * 2.0f;
  if (base < 15.0f) base = 15.0f;
  c.maxPatience = c.patience = base + float(parts) * 1.5f;
  c.x = rnd() < 0.5f ? -6.8f : 6.8f;
  c.z = -1.6f;
  c.tx = SLOT_X[slot];
  c.tz = SLOT_Z;
  c.phase = rnd() * 6.0f;
  c.happy = false;
  slotOwner[slot] = id;
}

void leave(Customer& c, bool happy) {
  if (c.slot >= 0) slotOwner[c.slot] = -1;
  c.slot = -1;
  c.state = 2;
  c.happy = happy;
  c.tx = c.x < 0 ? -6.8f : 6.8f;
  if (c.x > -0.5f && c.x < 0.5f) c.tx = rnd() < 0.5f ? -6.8f : 6.8f;
  c.tz = -1.6f;
}

void serve() {
  if (flyT >= 0) return;
  if (!cup) {
    say("컵이 비어 있어요");
    return;
  }
  int best = -1;
  for (int i = 0; i < NCUST; i++) {
    const Customer& c = cust[i];
    if (!c.active || c.state != 1 || RECIPES[c.recipe].mask != cup) continue;
    if (best < 0 || c.patience < cust[best].patience) best = i;
  }
  if (best < 0) {
    say("그 음료를 주문한 손님이 없어요!");
    combo = 0;
    return;
  }
  Customer& c = cust[best];
  const Recipe& r = RECIPES[c.recipe];
  const float ratio = c.patience / c.maxPatience;
  combo++;
  int tip = ratio > 0.6f ? 1000 : (ratio > 0.3f ? 500 : 0);
  tip += 100 * (combo - 1 > 10 ? 10 : combo - 1);
  money += r.price + tip;
  daySales += r.price;
  dayTips += tip;
  dayServed++;

  float sx = W / 2, sy = H / 2;
  project({c.x, 1.9f, c.z}, sx, sy);
  popup(("+" + won(r.price)).c_str(), sx, sy - 40, "#ffe9a8");
  if (tip > 0) popup(("팁 +" + won(tip)).c_str(), sx, sy - 5, "#a8f0c0");

  flyMask = cup;
  flyX = SLOT_X[c.slot] * 0.8f;
  flyT = 0;
  cup = 0;
  leave(c, true);
}

void updateCustomers(float dt) {
  for (int i = 0; i < NCUST; i++) {
    Customer& c = cust[i];
    if (!c.active) continue;
    c.phase += dt;
    if (c.state == 1) {
      c.patience -= dt;
      c.yaw = lerp(c.yaw, 0, clampf(dt * 10, 0, 1));
      if (c.patience <= 0) {
        float sx = W / 2, sy = H / 2;
        project({c.x, 1.9f, c.z}, sx, sy);
        popup("너무 오래 걸려요!", sx, sy - 20, "#ff9a8a");
        leave(c, false);
        dayLost++;
        combo = 0;
        hearts--;
        if (hearts <= 0) {
          hearts = 0;
          state = GAME_OVER;
        }
      }
      continue;
    }
    const float dx = c.tx - c.x, dz = c.tz - c.z;
    const float dist = sqrtf(dx * dx + dz * dz);
    const float step = (c.state == 2 && !c.happy ? 2.6f : 3.4f) * dt;
    if (dist <= step) {
      c.x = c.tx;
      c.z = c.tz;
      if (c.state == 0) c.state = 1;
      else c.active = false;
    } else {
      c.x += dx / dist * step;
      c.z += dz / dist * step;
      float target = atan2f(dx, dz) * 180.0f / PI;
      float d = target - c.yaw;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      c.yaw += d * clampf(dt * 12, 0, 1);
    }
  }
}

void play(float dt) {
  dayTime += dt;
  if (dayTime < DAY_LENGTH) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnCustomer();
      float gap = 7.5f - float(day) * 0.7f;
      if (gap < 3.0f) gap = 3.0f;
      spawnTimer = gap * (0.75f + rnd() * 0.5f);
    }
  }
  updateCustomers(dt);
  if (state != PLAY) return;

  // 재료
  if (flyT < 0) {
    for (int i = 0; i < NING; i++) {
      if (!keyHit[i] || INGS[i].day > day) continue;
      cup |= 1 << i;
    }
    if (keyHit[K_X]) cup = 0;
  }
  if (keyHit[K_SPACE]) serve();

  if (dayTime >= DAY_LENGTH) {
    bool any = false;
    for (int i = 0; i < NCUST; i++) any = any || cust[i].active;
    if (!any) {
      state = DAY_END;
      cup = 0;
    }
  }
}

// ---------------------------------------------------------------- 3D

void update3D(float dt) {
  for (int i = 0; i < NCUST; i++) {
    Customer& c = cust[i];
    const bool show = c.active && state != TITLE && state != GAME_OVER;
    c.e.setVisible(show);
    if (!show) continue;
    float y = 0, x = c.x;
    if (c.state == 1) {
      y = 0.012f * sinf(c.phase * 2.5f);
      if (c.patience < c.maxPatience * 0.3f) x += 0.02f * sinf(c.phase * 30.0f);  // 초조해한다
    } else if (c.state == 2 && c.happy) {
      y = 0.16f * fabsf(sinf(c.phase * 9.0f));
    } else {
      y = 0.05f * fabsf(sinf(c.phase * 9.0f));
    }
    c.e.setPosition({x, y, c.z});
    c.e.setRotation({0, c.yaw, 0});
  }

  // 컵
  int m = cup;
  Vec3 pos{0, 1.06f, 1.1f};
  if (flyT >= 0) {
    flyT += dt / 0.4f;
    if (flyT >= 1) {
      flyT = -1;
      shownLevel = 0;
    } else {
      const float k = flyT * flyT * (3 - 2 * flyT);
      m = flyMask;
      pos.x = lerp(0, flyX, k);
      pos.z = lerp(1.1f, 0.72f, k);
      pos.y = 1.06f + sinf(k * PI) * 0.2f;
    }
  }
  cupRig.setPosition(pos);

  int kind = -1;
  if (m & MATCHA) kind = L_MATCHA;
  else if (m & CHOCO) kind = L_MOCHA;
  else if ((m & SHOT) && (m & MILK)) kind = L_LATTE;
  else if ((m & SHOT) && (m & WATER)) kind = L_AMERICANO;
  else if (m & SHOT) kind = L_ESPRESSO;
  else if (m & MILK) kind = L_MILK;
  else if (m & WATER) kind = L_WATER;

  float level = 0;
  if (m & SHOT) level += 0.2f;
  if (m & WATER) level += 0.5f;
  if (m & MILK) level += 0.5f;
  if (m & MATCHA) level += 0.15f;
  if (m & CHOCO) level += 0.15f;
  if ((m & ICE) && level > 0) level += 0.12f;
  if (level > 0.9f) level = 0.9f;
  shownLevel += (level - shownLevel) * clampf(dt * 12, 0, 1);

  const float tall = shownLevel * 0.3f;
  for (int i = 0; i < 7; i++) {
    const bool on = i == kind && tall > 0.004f;
    liq[i].setVisible(on);
    if (!on) continue;
    liq[i].setScale({0.23f, tall, 0.23f});
    liq[i].setPosition({0, 0.012f + tall / 2, 0});
  }
  const float top = 0.012f + tall;
  const float iceY = top - 0.02f < 0.05f ? 0.05f : top - 0.02f;
  const float iceOff[3][2] = {{-0.045f, 0.03f}, {0.05f, -0.02f}, {0.0f, -0.055f}};
  for (int i = 0; i < 3; i++) {
    ice[i].setVisible((m & ICE) != 0);
    ice[i].setPosition({iceOff[i][0], iceY + 0.006f * float(i), iceOff[i][1]});
  }
  const float whipY = (top < 0.04f ? 0.04f : top) + 0.03f;
  whipBase.setVisible((m & WHIP) != 0);
  whipTop.setVisible((m & WHIP) != 0);
  whipBase.setPosition({0, whipY, 0});
  whipTop.setPosition({0, whipY + 0.075f, 0});
  caramel.setVisible((m & CARAMEL) != 0);
  caramel.setPosition({0, (m & WHIP) ? whipY + 0.035f : top + 0.012f, 0});
}

// ---------------------------------------------------------------- 2D

/// 재료 알약들을 한 줄로 그린다. (cx, cy)가 줄의 가운데.
void drawChips(int mask, float cx, float cy, int px) {
  ui::font(font(600, px));
  const float pad = float(px) * 0.55f, dot = float(px) * 0.42f, gap = 6;
  float total = 0;
  for (int b = 0; b < NING; b++)
    if (mask & (1 << b)) total += ui::textWidth(INGS[b].name) + pad * 2 + dot * 2 + 6 + gap;
  total -= gap;
  float x = cx - total / 2;
  const float h = float(px) + 12;
  for (int b = 0; b < NING; b++) {
    if (!(mask & (1 << b))) continue;
    ui::font(font(600, px));
    const float w = ui::textWidth(INGS[b].name) + pad * 2 + dot * 2 + 6;
    rrect(x, cy - h / 2, w, h, h / 2, "#efe4d6");
    circle(x + pad + dot, cy, dot + 1.5f, "#8a7566");
    circle(x + pad + dot, cy, dot, INGS[b].color);
    text(INGS[b].name, x + pad + dot * 2 + 6, cy + 1, 600, px, "#3a2a22");
    x += w + gap;
  }
}

void drawBubble(const Customer& c) {
  float sx, sy;
  if (!project({c.x, 2.0f, c.z}, sx, sy)) return;
  const Recipe& r = RECIPES[c.recipe];
  const float w = 300, h = 116;
  const float x = sx - w / 2;
  float y = sy - h - 16;
  if (y < 92) y = 92;
  const float ratio = clampf(c.patience / c.maxPatience, 0, 1);
  const bool hurry = ratio < 0.3f;

  ui::shadow("rgba(0,0,0,.3)", 16);
  rrect(x, y, w, h, 20, hurry ? "#ffe3dc" : "#fffaf2");
  ui::noShadow();
  ui::fillColor(hurry ? "#ffe3dc" : "#fffaf2");
  ui::beginPath();
  ui::moveTo(sx - 14, y + h - 1);
  ui::lineTo(sx + 14, y + h - 1);
  ui::lineTo(sx, y + h + 16);
  ui::closePath();
  ui::fill();

  text(r.name, sx, y + 27, 800, 25, "#3a2a22", ui::Align::Center);
  drawChips(r.mask, sx, y + 66, 16);
  rrect(x + 18, y + h - 20, w - 36, 8, 4, "#e6d8c6");
  if (ratio > 0.01f)
    rrect(x + 18, y + h - 20, (w - 36) * ratio, 8, 4, hurry ? "#e2553a" : (ratio < 0.6f ? "#e2a03a" : "#5fae6b"));
}

void drawHud() {
  rrect(20, 16, W - 40, 60, 30, "rgba(38,28,24,.9)");
  char b[64];
  snprintf(b, sizeof(b), "DAY %d", day);
  text(b, 52, 47, 800, 28, "#ffd9a0");

  const float frac = clampf(dayTime / DAY_LENGTH, 0, 1);
  int minutes = 9 * 60 + int(frac * 9 * 60);
  minutes -= minutes % 10;
  snprintf(b, sizeof(b), "%02d:%02d", minutes / 60, minutes % 60);
  text(b, 190, 47, 700, 26, "#ffffff");
  rrect(280, 41, 240, 12, 6, "rgba(255,255,255,.18)");
  if (frac > 0.01f) rrect(280, 41, 240 * frac, 12, 6, frac >= 1 ? "#e2703a" : "#ffd9a0");
  if (frac >= 1) text("마감! 남은 손님까지만", 540, 47, 600, 20, "#ffb59a");

  text(won(money).c_str(), W - 52, 47, 800, 30, "#ffffff", ui::Align::Right);
  for (int i = 0; i < MAX_HEARTS; i++)
    text("♥", W - 300 - float(MAX_HEARTS - 1 - i) * 34, 48, 700, 30, i < hearts ? "#ff6b6b" : "rgba(255,255,255,.2)", ui::Align::Center);
  if (combo >= 2) {
    snprintf(b, sizeof(b), "%d 콤보!", combo);
    text(b, W - 480, 47, 800, 26, "#a8f0c0", ui::Align::Right);
  }
}

void drawPanel() {
  const float ph = 196, py = H - ph - 16;
  rrect(20, py, W - 40, ph, 30, "rgba(38,28,24,.92)");

  const float bw = 118, bh = 148, gap = 12, tw = 124, sw = 236;
  const float total = NING * bw + (NING - 1) * gap + 28 + tw + gap + sw;
  float x = (W - total) / 2;
  const float y = py + (ph - bh) / 2;
  const bool busy = flyT >= 0;

  for (int i = 0; i < NING; i++, x += bw + gap) {
    const Ingredient& g = INGS[i];
    const bool locked = g.day > day;
    const bool in = (cup & (1 << i)) != 0;
    const bool hover = !locked && inside(x, y, bw, bh);
    const float oy = hover ? -4.0f : 0.0f;
    if (locked) {
      rrect(x, y, bw, bh, 22, "rgba(255,255,255,.07)");
      char b[32];
      snprintf(b, sizeof(b), "DAY %d", g.day);
      text(g.name, x + bw / 2, y + 58, 700, 22, "rgba(255,255,255,.35)", ui::Align::Center);
      text(b, x + bw / 2, y + 92, 600, 17, "rgba(255,255,255,.3)", ui::Align::Center);
      continue;
    }
    rrect(x, y + oy, bw, bh, 22, in ? "#ffd9a0" : "#fff8ee");
    if (in) {
      ui::strokeColor("#e2703a");
      ui::lineWidth(4);
      ui::beginPath();
      ui::roundRect(x + 2, y + oy + 2, bw - 4, bh - 4, 20);
      ui::stroke();
    }
    circle(x + bw / 2, y + oy + 58, 33, "#8a7566");
    circle(x + bw / 2, y + oy + 58, 30, g.color);
    char k[4];
    snprintf(k, sizeof(k), "%d", i + 1);
    text(k, x + 16, y + oy + 20, 700, 17, "#a08b7c");
    if (in) text("✓", x + bw - 20, y + oy + 21, 800, 20, "#e2703a", ui::Align::Center);
    text(g.name, x + bw / 2, y + oy + 119, 800, 23, "#3a2a22", ui::Align::Center);
    if (hover && clicked && !busy && state == PLAY) cup |= 1 << i;
  }
  x += 28 - gap;

  {  // 버리기
    const bool hover = inside(x, y, tw, bh);
    rrect(x, y + (hover ? -4.0f : 0.0f), tw, bh, 22, "#75665e");
    text("버리기", x + tw / 2, y + bh / 2 - 8 + (hover ? -4.0f : 0.0f), 800, 24, "#ffffff", ui::Align::Center);
    text("X", x + tw / 2, y + bh / 2 + 26 + (hover ? -4.0f : 0.0f), 600, 17, "rgba(255,255,255,.6)", ui::Align::Center);
    if (hover && clicked && !busy && state == PLAY) cup = 0;
    x += tw + gap;
  }
  {  // 서빙
    const bool hover = inside(x, y, sw, bh);
    rrect(x, y + (hover ? -4.0f : 0.0f), sw, bh, 22, cup ? "#e2703a" : "#9b6a52");
    text("서빙 ▶", x + sw / 2, y + bh / 2 - 8 + (hover ? -4.0f : 0.0f), 800, 36, "#ffffff", ui::Align::Center);
    text("Space", x + sw / 2, y + bh / 2 + 32 + (hover ? -4.0f : 0.0f), 600, 17, "rgba(255,255,255,.7)", ui::Align::Center);
    if (hover && clicked && state == PLAY) serve();
  }

  // 지금 컵에 든 것
  const float cy = py - 36;
  if (!cup) {
    if (flyT < 0) {
      rrect(W / 2 - 190, cy - 22, 380, 44, 22, "rgba(38,28,24,.7)");
      text("재료를 눌러 음료를 만드세요", W / 2, cy + 1, 600, 20, "rgba(255,255,255,.85)", ui::Align::Center);
    }
  } else {
    const int r = recipeFor(cup);
    rrect(W / 2 - 300, cy - 26, 600, 52, 26, "rgba(38,28,24,.85)");
    drawChips(cup, W / 2 - 110, cy, 17);
    text(r >= 0 ? RECIPES[r].name : "???", W / 2 + 280, cy + 1, 800, 21, r >= 0 ? "#ffd9a0" : "rgba(255,255,255,.5)", ui::Align::Right);
  }
}

void drawPopups(float dt) {
  for (int i = 0; i < 8; i++) {
    Popup& p = popups[i];
    if (p.t <= 0) continue;
    p.t -= dt;
    p.y -= dt * 50;
    ui::alpha(clampf(p.t / 0.4f, 0, 1));
    ui::shadow("rgba(0,0,0,.6)", 8);
    text(p.text, p.x, p.y, 800, 30, p.color, ui::Align::Center);
    ui::noShadow();
    ui::alpha(1);
  }
  if (toastT > 0) {
    toastT -= dt;
    ui::alpha(clampf(toastT / 0.3f, 0, 1));
    ui::font(font(700, 24));
    const float w = ui::textWidth(toast) + 56;
    rrect(W / 2 - w / 2, H * 0.42f - 28, w, 56, 28, "rgba(200,60,40,.92)");
    text(toast, W / 2, H * 0.42f + 1, 700, 24, "#ffffff", ui::Align::Center);
    ui::alpha(1);
  }
}

/// 가운데 카드를 깔고 그 왼쪽 위 자리를 돌려준다.
void card(float w, float h, float& x, float& y) {
  ui::fillColor("rgba(30,20,15,.62)");
  ui::fillRect(0, 0, W, H);
  x = (W - w) / 2;
  y = (H - h) / 2;
  ui::shadow("rgba(0,0,0,.45)", 40);
  rrect(x, y, w, h, 36, "#fffaf2");
  ui::noShadow();
}

void row(const char* label, const char* value, float x, float y, float w) {
  text(label, x, y, 600, 26, "#75665e");
  text(value, x + w, y, 800, 28, "#3a2a22", ui::Align::Right);
}

void drawTitle() {
  float x, y;
  const float w = 820, h = 600;
  card(w, h, x, y);
  text("구름 로스터리", W / 2, y + 96, 900, 76, "#3a2a22", ui::Align::Center);
  text("오늘부터 내가 바리스타", W / 2, y + 164, 600, 26, "#e2703a", ui::Align::Center);
  const char* lines[] = {
      "손님 머리 위 주문서의 재료를 그대로 컵에 담으세요",
      "재료 버튼 클릭 또는 숫자키 1 ~ 8, 버리기는 X",
      "서빙은 Space — 빠를수록 팁, 이어서 성공하면 콤보",
      "손님이 기다리다 떠나면 ♥ 를 잃어요",
  };
  for (int i = 0; i < 4; i++) {
    circle(x + 110, y + 246 + float(i) * 50, 6, "#e2703a");
    text(lines[i], x + 132, y + 247 + float(i) * 50, 600, 24, "#4f4038");
  }
  if (button(W / 2 - 170, y + h - 124, 340, 76, "영업 시작", "#e2703a") || keyHit[K_ENTER] || keyHit[K_SPACE]) newGame();
}

void drawDayEnd() {
  float x, y;
  const float w = 720, h = 620;
  card(w, h, x, y);
  char b[96];
  snprintf(b, sizeof(b), "DAY %d 마감", day);
  text(b, W / 2, y + 80, 900, 56, "#3a2a22", ui::Align::Center);
  const float rx = x + 110, rw = w - 220;
  snprintf(b, sizeof(b), "%d명", dayServed);
  row("음료를 받은 손님", b, rx, y + 170, rw);
  snprintf(b, sizeof(b), "%d명", dayLost);
  row("그냥 돌아간 손님", b, rx, y + 222, rw);
  row("오늘 매출", won(daySales).c_str(), rx, y + 274, rw);
  row("팁", won(dayTips).c_str(), rx, y + 326, rw);
  rrect(rx, y + 358, rw, 2, 1, "#e6d8c6");
  row("모은 돈", won(money).c_str(), rx, y + 396, rw);

  std::string fresh;
  for (int i = 0; i < NREC; i++) {
    if (RECIPES[i].day != day + 1) continue;
    if (!fresh.empty()) fresh += ", ";
    fresh += RECIPES[i].name;
  }
  if (!fresh.empty()) text(("내일의 새 메뉴: " + fresh).c_str(), W / 2, y + 452, 700, 21, "#e2703a", ui::Align::Center);
  else text("내일은 손님이 더 바빠져요", W / 2, y + 452, 700, 21, "#e2703a", ui::Align::Center);

  if (button(W / 2 - 170, y + h - 116, 340, 76, "다음 날 ▶", "#e2703a") || keyHit[K_ENTER]) {
    day++;
    if (hearts < MAX_HEARTS) hearts++;
    beginDay();
  }
}

void drawGameOver() {
  float x, y;
  const float w = 720, h = 500;
  card(w, h, x, y);
  text("오늘은 문을 닫아요", W / 2, y + 90, 900, 54, "#3a2a22", ui::Align::Center);
  char b[96];
  snprintf(b, sizeof(b), "DAY %d 까지 가게를 지켰어요", day);
  text(b, W / 2, y + 170, 600, 26, "#75665e", ui::Align::Center);
  text(won(money).c_str(), W / 2, y + 256, 900, 64, "#e2703a", ui::Align::Center);
  if (button(W / 2 - 170, y + h - 116, 340, 76, "다시 시작", "#e2703a") || keyHit[K_ENTER]) newGame();
}

}  // namespace

// ---------------------------------------------------------------- 진입점

void start() {
  char name[32];
  for (int i = 0; i < NCUST; i++) {
    snprintf(name, sizeof(name), "Cust%d", i + 1);
    cust[i].e = scene::find(name);
    cust[i].e.setVisible(false);
  }
  cupRig = scene::find("CupRig");
  const char* liquids[7] = {"LiqEspresso", "LiqAmericano", "LiqLatte", "LiqMocha", "LiqMilk", "LiqWater", "LiqMatcha"};
  for (int i = 0; i < 7; i++) liq[i] = scene::find(liquids[i]);
  for (int i = 0; i < 3; i++) {
    snprintf(name, sizeof(name), "Ice%d", i + 1);
    ice[i] = scene::find(name);
  }
  whipBase = scene::find("WhipBase");
  whipTop = scene::find("WhipTop");
  caramel = scene::find("Caramel");

  const LocalTime t = localTime();
  rngState ^= unsigned(t.second + t.minute * 60 + t.hour * 3600 + t.day * 86400) * 2654435761u;
  if (!rngState) rngState = 1;
  state = TITLE;
}

void update(float dt) {
  if (dt > 0.1f) dt = 0.1f;
  S = height() / 1080.0f;
  if (width() / 1500.0f < S) S = width() / 1500.0f;
  if (S < 0.05f) S = 0.05f;
  W = width() / S;
  H = height() / S;
  const Pointer p = pointer();
  mx = p.x / S;
  my = p.y / S;
  clicked = p.pressed;
  for (int i = 0; i < NKEY; i++) {
    const bool down = key(KEYS[i]);
    keyHit[i] = down && !keyWas[i];
    keyWas[i] = down;
  }

  ui::scale(S, S);

  if (state == PLAY) play(dt);
  update3D(dt);

  if (state == PLAY || state == DAY_END) {
    for (int i = 0; i < NCUST; i++)
      if (cust[i].active && cust[i].state == 1) drawBubble(cust[i]);
  }
  if (state != TITLE) {
    drawHud();
    drawPanel();
    drawPopups(dt);
  }
  if (state == TITLE) drawTitle();
  else if (state == DAY_END) drawDayEnd();
  else if (state == GAME_OVER) drawGameOver();
}
