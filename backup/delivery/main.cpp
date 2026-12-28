// 깡충 카페 러시 — 매장을 뛰어다니며 음료를 테이블로 나르는 배달 게임.
//
// 씬(res/scenes/main.gcp)의 오브젝트 이름:
//   Usagi            플레이어 (애니메이션 Idle / Run / Jump)
//   CamRig > MainCamera   따라다니는 카메라 (CamRig는 좌우 회전만, MainCamera는 거리와 높이)
//   PickupPad, PadCup     음료를 받는 자리
//   Order1 ~ Order9       테이블마다 하나씩 있는 주문 컵
//   Carry1 ~ Carry3       들고 있는 컵
//   Bean1 ~ Bean5         보너스 원두
// 벽·가구와의 충돌은 shop_map.h의 지도로 한다 (매장 모델의 위치·스케일에 맞춰 뽑은 것).
#include "hyreal.h"

#include <cmath>
#include <cstdio>
#include <string>

#include "shop_map.h"

using namespace hyreal;

namespace {

const float PI = 3.14159265f;
const char* FONT = "system-ui, 'Malgun Gothic', sans-serif";

// ---------------------------------------------------------------- 조절값

const float WALK_SPEED = 4.0f, DASH_SPEED = 6.6f;
const float FEET_Y = 0.291f;          // 모델의 발이 바닥에 닿는 높이 (스케일 0.6 기준)
const float JUMP_TIME = 0.85f;        // Jump 클립의 길이
const float CAM_FOV = 60.0f;          // 씬의 MainCamera와 같아야 한다 (말풍선 자리 계산)
const float CAM_DIST = 3.6f, CAM_RISE = 1.5f, CAM_LOOK_Y = 1.0f;
const float PAD_X = -0.1f, PAD_Z = -3.9f, PAD_RADIUS = 1.2f;
const float DELIVER_RADIUS = 1.75f;
const float TABLE_TOP = 0.93f, MARKER_Y = 1.75f;
const int MAX_CARRY = 3, MAX_HEARTS = 3;

struct Table {
  float x, z;
  Entity e;
  int st = 0;  // 0 비어 있음, 1 주문하고 기다리는 중, 2 음료를 받았다
  float patience = 0, maxPatience = 1, t = 0;
};
const int NTABLE = 9;
Table tables[NTABLE] = {
    {3.3f, -10.75f}, {3.3f, -8.75f}, {3.3f, -6.75f}, {3.3f, -4.6f}, {3.3f, -2.5f},
    {3.3f, 2.1f},    {3.3f, 4.25f},  {3.3f, 6.4f},   {-2.5f, 2.9f},
};

struct Bean {
  Entity e;
  bool on = false;
  float x = 0, z = 0, wait = 0, phase = 0;
};
const int NBEAN = 5;
Bean beans[NBEAN];

// ---------------------------------------------------------------- 상태

enum State { TITLE, PLAY, OVER };
State state = TITLE;

Entity player, camRig, cam, pad, padCup, carryE[MAX_CARRY];
float px = 1.0f, pz = 0.5f, faceYaw = 180.0f;  // faceYaw: 바라보는 쪽 (도, +Z가 0)
float vx = 0, vz = 0;
float jumpT = 0, stamina = 1;
bool dashing = false;
int anim = -1;  // 0 Idle, 1 Run, 2 Jump

float camYaw = 0, camK = 1, rigX = 1.0f, rigZ = 0.5f;
float lastPointerX = 0;

int hearts = MAX_HEARTS, score = 0, best = 0, combo = 0, served = 0, carry = 0;
float elapsed = 0, spawnTimer = 0, padTimer = 0, clock_ = 0;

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

const char* KEYS[] = {"Space", "Enter"};
const int NKEY = 2;
enum { K_SPACE, K_ENTER };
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
float wrapPi(float a) {
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return a;
}
float wrapDeg(float a) {
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
}

bool mapBit(const char* hex, float x, float z) {
  const int cx = int(floorf((x - MAP_X0) / MAP_CELL)), cz = int(floorf((z - MAP_Z0) / MAP_CELL));
  if (cx < 0 || cz < 0 || cx >= MAP_NX || cz >= MAP_NZ) return false;
  const int i = cz * MAP_NX + cx;
  const char c = hex[i >> 2];
  const int v = c <= '9' ? c - '0' : c - 'a' + 10;
  return (v >> (i & 3)) & 1;
}
bool walkable(float x, float z) { return mapBit(MAP_WALK, x, z); }
bool tallAt(float x, float z) { return mapBit(MAP_TALL, x, z); }

std::string won(int v) {
  char b[32];
  snprintf(b, sizeof(b), "%d", v);
  std::string s = b;
  for (int i = int(s.size()) - 3; i > 0; i -= 3) s.insert(size_t(i), ",");
  return "₩" + s;
}

const char* font(int weight, int size) {
  static char b[96];
  snprintf(b, sizeof(b), "%d %dpx %s", weight, size, FONT);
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
void text(const char* s, float x, float y, int weight, int size, const char* color, ui::Align align = ui::Align::Left) {
  ui::font(font(weight, size));
  ui::fillColor(color);
  ui::textAlign(align);
  ui::textBaseline(ui::Baseline::Middle);
  ui::fillText(s, x, y);
}
bool inside(float x, float y, float w, float h) { return mx >= x && mx <= x + w && my >= y && my <= y + h; }

bool button(float x, float y, float w, float h, const char* label, const char* color) {
  const bool hover = inside(x, y, w, h);
  const float oy = hover ? -3.0f : 0.0f;
  ui::shadow("rgba(0,0,0,.35)", 14);
  rrect(x, y + oy, w, h, h / 2, color);
  ui::noShadow();
  text(label, x + w / 2, y + h / 2 + oy, 700, 32, "#ffffff", ui::Align::Center);
  return hover && clicked;
}

/// 테이크아웃 컵 그림. (x, y)가 가운데, s가 크기.
void cupIcon(float x, float y, float s, const char* body, const char* band) {
  ui::fillColor(body);
  ui::beginPath();
  ui::moveTo(x - 0.42f * s, y - 0.42f * s);
  ui::lineTo(x + 0.42f * s, y - 0.42f * s);
  ui::lineTo(x + 0.3f * s, y + 0.6f * s);
  ui::lineTo(x - 0.3f * s, y + 0.6f * s);
  ui::closePath();
  ui::fill();
  ui::fillColor(band);
  ui::beginPath();
  ui::moveTo(x - 0.39f * s, y - 0.12f * s);
  ui::lineTo(x + 0.39f * s, y - 0.12f * s);
  ui::lineTo(x + 0.345f * s, y + 0.26f * s);
  ui::lineTo(x - 0.345f * s, y + 0.26f * s);
  ui::closePath();
  ui::fill();
  rrect(x - 0.5f * s, y - 0.6f * s, s, 0.2f * s, 0.08f * s, body);
}

void popup(const char* s, float x, float y, const char* color) {
  int slot = 0;
  for (int i = 0; i < 8; i++) {
    if (popups[i].t <= 0) { slot = i; break; }
    if (popups[i].t < popups[slot].t) slot = i;
  }
  snprintf(popups[slot].text, sizeof(popups[slot].text), "%s", s);
  popups[slot].x = x;
  popups[slot].y = y;
  popups[slot].t = 1.3f;
  popups[slot].color = color;
}
void say(const char* s) {
  snprintf(toast, sizeof(toast), "%s", s);
  toastT = 1.8f;
}

// ---------------------------------------------------------------- 카메라

float camPitch() { return -atan2f(CAM_RISE, CAM_DIST); }

/// 월드의 점이 화면(디자인 px)의 어디에 보이는가. 화면 밖이면 false이고, (dx, dy)는 그쪽을 가리키는 방향이다.
bool project(Vec3 p, float& sx, float& sy, float& dx, float& dy) {
  const float pitch = camPitch();
  const float sy_ = sinf(camYaw), cy_ = cosf(camYaw), sp = sinf(pitch), cp = cosf(pitch);
  const float ex = rigX + CAM_DIST * camK * sy_, ey = CAM_LOOK_Y + CAM_RISE * camK, ez = rigZ + CAM_DIST * camK * cy_;
  const float qx = p.x - ex, qy = p.y - ey, qz = p.z - ez;
  const float depth = qx * (-cp * sy_) + qy * sp + qz * (-cp * cy_);
  const float right = qx * cy_ - qz * sy_;
  const float up = qx * (sp * sy_) + qy * cp + qz * (sp * cy_);
  dx = right;
  dy = -up;
  if (depth < 0.2f) return false;
  const float t = tanf(CAM_FOV * PI / 360.0f);
  const float vh = height();
  sx = (width() / 2 + right / (depth * t) * vh / 2) / S;
  sy = (vh / 2 - up / (depth * t) * vh / 2) / S;
  dx = sx - W / 2;
  dy = sy - H / 2;
  return sx > 70 && sx < W - 70 && sy > 150 && sy < H - 190;
}

/// 화면 가운데에서 (dx, dy) 쪽으로 가장자리까지 간 자리.
void toEdge(float dx, float dy, float& x, float& y) {
  if (fabsf(dx) < 0.001f && fabsf(dy) < 0.001f) dy = 1;
  const float hx = W / 2 - 80, hyTop = H / 2 - 160, hyBottom = H / 2 - 200;
  float k = 1e9f;
  if (fabsf(dx) > 0.001f) k = hx / fabsf(dx);
  if (fabsf(dy) > 0.001f) {
    const float ky = (dy < 0 ? hyTop : hyBottom) / fabsf(dy);
    if (ky < k) k = ky;
  }
  x = W / 2 + dx * k;
  y = H / 2 + dy * k;
}

void updateCamera(float dt) {
  const float f = clampf(dt * 12, 0, 1);
  rigX += (px - rigX) * f;
  rigZ += (pz - rigZ) * f;

  // 벽이나 기둥에 가리면 카메라를 당긴다
  float reach = CAM_DIST;
  const float sx = sinf(camYaw), cz = cosf(camYaw);
  for (float t = 0.3f; t <= CAM_DIST; t += 0.1f) {
    if (tallAt(rigX + sx * t, rigZ + cz * t)) {
      reach = t - 0.3f;
      break;
    }
  }
  const float target = clampf(reach / CAM_DIST, 0.16f, 1);
  camK += (target - camK) * clampf(dt * (target < camK ? 16.0f : 3.0f), 0, 1);

  camRig.setPosition({rigX, 0, rigZ});
  camRig.setRotation({0, camYaw * 180 / PI, 0});
  cam.setPosition({0, CAM_LOOK_Y + CAM_RISE * camK, CAM_DIST * camK});
  cam.setRotation({camPitch() * 180 / PI, 0, 0});
}

// ---------------------------------------------------------------- 게임 진행

void placeBean(Bean& b) {
  for (int tries = 0; tries < 40; tries++) {
    const float x = -4.2f + rnd() * 8.6f, z = -11.0f + rnd() * 17.8f;
    if (!walkable(x, z)) continue;
    const float dx = x - px, dz = z - pz;
    if (dx * dx + dz * dz < 9) continue;
    b.x = x;
    b.z = z;
    b.on = true;
    return;
  }
  b.wait = 1;
}

void newGame() {
  state = PLAY;
  hearts = MAX_HEARTS;
  score = combo = served = carry = 0;
  elapsed = 0;
  spawnTimer = 1.2f;
  padTimer = 0;
  px = rigX = 1.0f;
  pz = rigZ = 0.5f;
  vx = vz = 0;
  faceYaw = 180;
  camYaw = 0;
  jumpT = 0;
  stamina = 1;
  for (int i = 0; i < NTABLE; i++) tables[i].st = 0;
  for (int i = 0; i < NBEAN; i++) {
    beans[i].on = false;
    beans[i].wait = 2.0f + float(i) * 2.5f;
    beans[i].phase = float(i) * 1.3f;
  }
  for (int i = 0; i < 8; i++) popups[i].t = 0;
  toastT = 0;
}

void spawnOrder() {
  int free[NTABLE], nfree = 0, waiting = 0;
  for (int i = 0; i < NTABLE; i++) {
    if (tables[i].st == 0) free[nfree++] = i;
    if (tables[i].st == 1) waiting++;
  }
  const int limit = 2 + int(elapsed / 30.0f);
  if (!nfree || waiting >= (limit > 6 ? 6 : limit)) return;
  Table& t = tables[free[rndInt(nfree)]];
  t.st = 1;
  float patience = 44.0f - elapsed * 0.09f;
  if (patience < 24) patience = 24;
  t.maxPatience = t.patience = patience;
  t.t = rnd() * 6.0f;
}

void popupAt(const char* s, float x, float y, float z, const char* color, float lift = 0) {
  float sx = W / 2, sy = H / 2, dx, dy;
  if (!project({x, y, z}, sx, sy, dx, dy)) toEdge(dx, dy, sx, sy);
  popup(s, sx, sy - lift, color);
}

void deliver(Table& t) {
  const float ratio = clampf(t.patience / t.maxPatience, 0, 1);
  combo++;
  const int tip = int(ratio * 10) * 100;
  int bonus = 200 * (combo - 1);
  if (bonus > 2000) bonus = 2000;
  const int gain = 1500 + tip + bonus;
  score += gain;
  served++;
  carry--;
  t.st = 2;
  t.t = 5.0f;
  popupAt(("+" + won(gain)).c_str(), t.x, 1.6f, t.z, "#ffe9a8");
  if (combo >= 2) {
    char b[32];
    snprintf(b, sizeof(b), "%d 콤보!", combo);
    popupAt(b, t.x, 1.6f, t.z, "#a8f0c0", 38);
  }
}

void movePlayer(float dt) {
  const float ix = float((key("KeyD") || key("ArrowRight")) - (key("KeyA") || key("ArrowLeft")));
  const float iz = float((key("KeyW") || key("ArrowUp")) - (key("KeyS") || key("ArrowDown")));
  float dx = -sinf(camYaw) * iz + cosf(camYaw) * ix;
  float dz = -cosf(camYaw) * iz - sinf(camYaw) * ix;
  const float len = sqrtf(dx * dx + dz * dz);
  const bool moving = len > 0.01f;

  const bool wantDash = key("ShiftLeft") || key("ShiftRight");
  if (!wantDash || stamina <= 0) dashing = false;
  else if (stamina > 0.15f) dashing = true;
  if (dashing && moving) stamina -= dt * 0.45f;
  else stamina += dt * 0.28f;
  stamina = clampf(stamina, 0, 1);

  float tvx = 0, tvz = 0;
  if (moving) {
    dx /= len;
    dz /= len;
    const float speed = dashing ? DASH_SPEED : WALK_SPEED;
    tvx = dx * speed;
    tvz = dz * speed;
    faceYaw += wrapDeg(atan2f(dx, dz) * 180 / PI - faceYaw) * clampf(dt * 14, 0, 1);
    // 달리는 쪽으로 카메라가 천천히 따라 돈다 (카메라 쪽으로 올 때는 돌지 않는다)
    const float diff = wrapPi(atan2f(-dx, -dz) - camYaw);
    if (fabsf(diff) < 2.3f) camYaw += diff * clampf(dt * 0.7f, 0, 1);
  }
  const float a = clampf(dt * 14, 0, 1);
  vx += (tvx - vx) * a;
  vz += (tvz - vz) * a;

  // 조금씩 나누어 움직이고, 막히면 벽을 따라 미끄러진다
  float mxLeft = vx * dt, mzLeft = vz * dt;
  const int steps = 1 + int(sqrtf(mxLeft * mxLeft + mzLeft * mzLeft) / 0.06f);
  for (int i = 0; i < steps; i++) {
    const float sx = mxLeft / float(steps), sz = mzLeft / float(steps);
    if (walkable(px + sx, pz + sz)) {
      px += sx;
      pz += sz;
    } else if (walkable(px + sx, pz)) {
      px += sx;
      vz *= 0.8f;
    } else if (walkable(px, pz + sz)) {
      pz += sz;
      vx *= 0.8f;
    }
  }

  if (keyHit[K_SPACE] && jumpT <= 0) jumpT = JUMP_TIME;
  if (jumpT > 0) jumpT -= dt;

  const int want = jumpT > 0 ? 2 : (moving ? 1 : 0);
  if (want != anim) {
    anim = want;
    if (anim == 2) player.playAnimation("Jump", false);
    else player.playAnimation(anim == 1 ? "Run" : "Idle", true);
  }
  player.setAnimationSpeed(anim == 1 ? (dashing ? 1.5f : 1.05f) : 1.0f);
}

void play(float dt) {
  elapsed += dt;

  // 카메라 돌리기
  const Pointer p = pointer();
  if (p.down && !p.pressed) camYaw += (p.x - lastPointerX) * 0.006f;
  lastPointerX = p.x;
  if (key("KeyQ")) camYaw += dt * 2.2f;
  if (key("KeyE")) camYaw -= dt * 2.2f;

  movePlayer(dt);
  camYaw = wrapPi(camYaw);

  // 주문
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnOrder();
    float gap = 7.0f - elapsed * 0.035f;
    if (gap < 2.8f) gap = 2.8f;
    spawnTimer = gap * (0.8f + rnd() * 0.4f);
  }
  int nearest = -1;
  float nearestD = DELIVER_RADIUS * DELIVER_RADIUS;
  for (int i = 0; i < NTABLE; i++) {
    Table& t = tables[i];
    t.t += dt * (t.st == 2 ? -1.0f : 1.0f);
    if (t.st == 2 && t.t <= 0) t.st = 0;
    if (t.st != 1) continue;
    t.patience -= dt;
    if (t.patience <= 0) {
      t.st = 0;
      combo = 0;
      hearts--;
      popupAt("기다리다 가 버렸어요…", t.x, 1.6f, t.z, "#ff9a8a");
      if (hearts <= 0) {
        hearts = 0;
        state = OVER;
        if (score > best) best = score;
        return;
      }
      continue;
    }
    const float dx = t.x - px, dz = t.z - pz, d = dx * dx + dz * dz;
    if (d < nearestD) {
      nearestD = d;
      nearest = i;
    }
  }
  if (nearest >= 0) {
    if (carry > 0) deliver(tables[nearest]);
    else if (toastT <= 0) say("음료가 없어요! 픽업대에서 받아 오세요");
  }

  // 픽업대
  {
    const float dx = PAD_X - px, dz = PAD_Z - pz;
    if (dx * dx + dz * dz < PAD_RADIUS * PAD_RADIUS && carry < MAX_CARRY) {
      padTimer += dt;
      if (padTimer >= 0.28f) {
        padTimer = 0;
        carry++;
      }
    } else {
      padTimer = 0;
    }
  }

  // 원두
  for (int i = 0; i < NBEAN; i++) {
    Bean& b = beans[i];
    if (!b.on) {
      b.wait -= dt;
      if (b.wait <= 0) placeBean(b);
      continue;
    }
    const float dx = b.x - px, dz = b.z - pz;
    if (dx * dx + dz * dz < 0.55f) {
      b.on = false;
      b.wait = 6.0f + rnd() * 5.0f;
      score += 300;
      stamina = 1;
      popupAt("+₩300", b.x, 0.8f, b.z, "#e8c79a");
    }
  }
}

// ---------------------------------------------------------------- 3D

float jumpLift() {
  if (jumpT <= 0) return 0;
  return sinf((1 - jumpT / JUMP_TIME) * PI) * 0.6f;
}

void update3D(float dt) {
  clock_ += dt;
  player.setPosition({px, FEET_Y, pz});
  player.setRotation({0, faceYaw + 180, 0});  // 모델은 -Z를 바라보고 만들어졌다

  const float lift = jumpLift();
  for (int i = 0; i < MAX_CARRY; i++) {
    const bool on = i < carry && state != TITLE;
    carryE[i].setVisible(on);
    if (!on) continue;
    const float lag = 0.035f * float(i + 1);
    carryE[i].setPosition({px - vx * lag, 1.5f + 0.33f * float(i) + lift + 0.03f * sinf(clock_ * 5 + float(i)), pz - vz * lag});
    carryE[i].setRotation({vz * 1.6f * float(i + 1), 0, -vx * 1.6f * float(i + 1)});
  }

  for (int i = 0; i < NTABLE; i++) {
    Table& t = tables[i];
    const bool on = t.st != 0 && state != TITLE;
    t.e.setVisible(on);
    if (!on) continue;
    if (t.st == 1) {
      const bool hurry = t.patience < t.maxPatience * 0.3f;
      const float s = 1.5f + (hurry ? 0.2f * sinf(clock_ * 14) : 0.0f);
      t.e.setPosition({t.x, MARKER_Y + 0.08f * sinf(t.t * 2.5f), t.z});
      t.e.setRotation({0, t.t * 90, 0});
      t.e.setScale({s, s, s});
    } else {
      t.e.setPosition({t.x, TABLE_TOP, t.z});
      t.e.setRotation({0, 0, 0});
      t.e.setScale({1, 1, 1});
    }
  }

  const float pulse = 1.4f + 0.08f * sinf(clock_ * 4);
  pad.setScale({pulse, 1, pulse});
  padCup.setPosition({PAD_X, 1.3f + 0.07f * sinf(clock_ * 2.4f), PAD_Z});
  padCup.setRotation({0, clock_ * 70, 0});

  for (int i = 0; i < NBEAN; i++) {
    Bean& b = beans[i];
    const bool on = b.on && state == PLAY;
    b.e.setVisible(on);
    if (!on) continue;
    b.e.setPosition({b.x, 0.5f + 0.08f * sinf(clock_ * 3 + b.phase), b.z});
    b.e.setRotation({20, clock_ * 120 + b.phase * 60, 0});
  }
}

// ---------------------------------------------------------------- 2D

void arrowHead(float x, float y, float dx, float dy, const char* color) {
  const float len = sqrtf(dx * dx + dy * dy);
  if (len < 0.001f) return;
  dx /= len;
  dy /= len;
  ui::fillColor(color);
  ui::beginPath();
  ui::moveTo(x + dx * 58, y + dy * 58);
  ui::lineTo(x + dx * 40 - dy * 13, y + dy * 40 + dx * 13);
  ui::lineTo(x + dx * 40 + dy * 13, y + dy * 40 - dx * 13);
  ui::closePath();
  ui::fill();
}

void drawOrderBubble(const Table& t) {
  float sx, sy, dx, dy;
  const bool on = project({t.x, MARKER_Y + 0.75f, t.z}, sx, sy, dx, dy);
  if (!on) toEdge(dx, dy, sx, sy);
  const float ratio = clampf(t.patience / t.maxPatience, 0, 1);
  const bool hurry = ratio < 0.3f;
  const char* color = hurry ? "#e2553a" : (ratio < 0.6f ? "#e2a03a" : "#4fae6b");
  const float r = 34 + (hurry ? 3 * sinf(clock_ * 14) : 0.0f);

  if (!on) arrowHead(sx, sy, dx, dy, color);
  ui::shadow("rgba(0,0,0,.35)", 12);
  circle(sx, sy, r, hurry ? "#ffe3dc" : "#fffaf2");
  ui::noShadow();
  ui::strokeColor("rgba(60,40,30,.15)");
  ui::lineWidth(7);
  ui::beginPath();
  ui::arc(sx, sy, r - 3.5f, 0, PI * 2);
  ui::stroke();
  ui::strokeColor(color);
  ui::lineCap(ui::Cap::Round);
  ui::beginPath();
  ui::arc(sx, sy, r - 3.5f, -PI / 2, -PI / 2 + PI * 2 * ratio);
  ui::stroke();
  cupIcon(sx, sy, 26, "#ffffff", "#e2703a");
  ui::strokeColor("rgba(60,40,30,.35)");
  ui::lineWidth(1.5f);

  const float ddx = t.x - px, ddz = t.z - pz;
  char b[16];
  snprintf(b, sizeof(b), "%dm", int(sqrtf(ddx * ddx + ddz * ddz) + 0.5f));
  ui::shadow("rgba(0,0,0,.7)", 6);
  text(b, sx, sy + r + 16, 700, 18, "#ffffff", ui::Align::Center);
  ui::noShadow();
}

void drawPadHint() {
  float sx, sy, dx, dy;
  const bool on = project({PAD_X, 2.1f, PAD_Z}, sx, sy, dx, dy);
  if (!on) {
    toEdge(dx, dy, sx, sy);
    arrowHead(sx, sy, dx, dy, "#3fbf7f");
  }
  ui::font(font(800, 20));
  const float w = ui::textWidth("음료 픽업") + 36;
  ui::shadow("rgba(0,0,0,.35)", 10);
  rrect(sx - w / 2, sy - 20, w, 40, 20, "#3fbf7f");
  ui::noShadow();
  text("음료 픽업", sx, sy + 1, 800, 20, "#ffffff", ui::Align::Center);
}

void drawHud() {
  // 왼쪽 위: 번 돈
  rrect(24, 20, 330, 68, 34, "rgba(38,28,24,.88)");
  text(won(score).c_str(), 54, 55, 800, 34, "#ffffff");
  if (combo >= 2) {
    char b[32];
    snprintf(b, sizeof(b), "%d 콤보", combo);
    text(b, 330, 55, 800, 22, "#a8f0c0", ui::Align::Right);
  }
  // 오른쪽 위: 남은 기회
  rrect(W - 24 - 190, 20, 190, 68, 34, "rgba(38,28,24,.88)");
  for (int i = 0; i < MAX_HEARTS; i++)
    text("♥", W - 24 - 95 + float(i - 1) * 46, 56, 700, 38, i < hearts ? "#ff6b6b" : "rgba(255,255,255,.2)", ui::Align::Center);

  // 아래: 들고 있는 컵과 대시
  const float bw = 420, bh = 112, bx = (W - bw) / 2, by = H - bh - 24;
  rrect(bx, by, bw, bh, 34, "rgba(38,28,24,.88)");
  for (int i = 0; i < MAX_CARRY; i++) {
    const float cx = bx + 62 + float(i) * 78, cy = by + 46;
    circle(cx, cy, 30, i < carry ? "#fff8ee" : "rgba(255,255,255,.1)");
    if (i < carry) cupIcon(cx, cy, 26, "#ffffff", "#e2703a");
    else cupIcon(cx, cy, 26, "rgba(255,255,255,.16)", "rgba(255,255,255,.1)");
  }
  text("대시", bx + 268, by + 34, 700, 18, "rgba(255,255,255,.7)");
  text("Shift", bx + bw - 34, by + 34, 600, 16, "rgba(255,255,255,.45)", ui::Align::Right);
  rrect(bx + 268, by + 52, 118, 14, 7, "rgba(255,255,255,.16)");
  if (stamina > 0.03f) rrect(bx + 268, by + 52, 118 * stamina, 14, 7, stamina < 0.2f ? "#e2553a" : "#ffd9a0");
  char b[48];
  snprintf(b, sizeof(b), "배달 %d잔", served);
  text(b, bx + bw / 2, by + 92, 600, 17, "rgba(255,255,255,.6)", ui::Align::Center);
}

void drawPopups(float dt) {
  for (int i = 0; i < 8; i++) {
    Popup& p = popups[i];
    if (p.t <= 0) continue;
    p.t -= dt;
    p.y -= dt * 55;
    ui::alpha(clampf(p.t / 0.4f, 0, 1));
    ui::shadow("rgba(0,0,0,.7)", 8);
    text(p.text, p.x, p.y, 800, 32, p.color, ui::Align::Center);
    ui::noShadow();
    ui::alpha(1);
  }
  if (toastT > 0) {
    toastT -= dt;
    ui::alpha(clampf(toastT / 0.3f, 0, 1));
    ui::font(font(700, 24));
    const float w = ui::textWidth(toast) + 56;
    rrect(W / 2 - w / 2, H * 0.3f - 28, w, 56, 28, "rgba(200,60,40,.92)");
    text(toast, W / 2, H * 0.3f + 1, 700, 24, "#ffffff", ui::Align::Center);
    ui::alpha(1);
  }
}

void card(float w, float h, float& x, float& y) {
  ui::fillColor("rgba(30,20,15,.55)");
  ui::fillRect(0, 0, W, H);
  x = (W - w) / 2;
  y = (H - h) / 2;
  ui::shadow("rgba(0,0,0,.45)", 40);
  rrect(x, y, w, h, 36, "#fffaf2");
  ui::noShadow();
}

void drawTitle() {
  float x, y;
  const float w = 860, h = 640;
  card(w, h, x, y);
  text("깡충 카페 러시", W / 2, y + 96, 900, 76, "#3a2a22", ui::Align::Center);
  text("오늘의 배달 담당은 나!", W / 2, y + 164, 600, 26, "#e2703a", ui::Align::Center);
  const char* lines[] = {
      "WASD · 방향키로 달리기,  Shift 대시,  Space 점프",
      "초록 픽업대에 서면 음료를 3잔까지 들 수 있어요",
      "컵이 떠 있는 테이블에 다가가면 자동으로 배달",
      "Q · E 또는 마우스 드래그로 카메라 돌리기",
      "손님을 3번 놓치면 영업 종료!  원두는 보너스",
  };
  for (int i = 0; i < 5; i++) {
    circle(x + 120, y + 240 + float(i) * 50, 6, "#e2703a");
    text(lines[i], x + 142, y + 241 + float(i) * 50, 600, 24, "#4f4038");
  }
  if (button(W / 2 - 170, y + h - 120, 340, 76, "배달 시작", "#e2703a") || keyHit[K_ENTER]) newGame();
}

void drawOver() {
  float x, y;
  const float w = 720, h = 540;
  card(w, h, x, y);
  text("영업 종료!", W / 2, y + 88, 900, 58, "#3a2a22", ui::Align::Center);
  char b[96];
  snprintf(b, sizeof(b), "%d분 %d초 동안 %d잔을 배달했어요", int(elapsed) / 60, int(elapsed) % 60, served);
  text(b, W / 2, y + 166, 600, 26, "#75665e", ui::Align::Center);
  text(won(score).c_str(), W / 2, y + 256, 900, 72, "#e2703a", ui::Align::Center);
  text(score >= best && score > 0 ? "최고 기록!" : ("최고 기록 " + won(best)).c_str(), W / 2, y + 328, 700, 24, "#4fae6b", ui::Align::Center);
  if (button(W / 2 - 170, y + h - 120, 340, 76, "다시 시작", "#e2703a") || keyHit[K_ENTER]) newGame();
}

}  // namespace

// ---------------------------------------------------------------- 진입점

void start() {
  player = scene::find("Usagi");
  camRig = scene::find("CamRig");
  cam = scene::find("MainCamera");
  pad = scene::find("PickupPad");
  padCup = scene::find("PadCup");
  char name[32];
  for (int i = 0; i < MAX_CARRY; i++) {
    snprintf(name, sizeof(name), "Carry%d", i + 1);
    carryE[i] = scene::find(name);
    carryE[i].setVisible(false);
  }
  for (int i = 0; i < NTABLE; i++) {
    snprintf(name, sizeof(name), "Order%d", i + 1);
    tables[i].e = scene::find(name);
    tables[i].e.setVisible(false);
  }
  for (int i = 0; i < NBEAN; i++) {
    snprintf(name, sizeof(name), "Bean%d", i + 1);
    beans[i].e = scene::find(name);
    beans[i].e.setVisible(false);
  }
  if (!player) hyreal::log("Usagi 오브젝트를 찾지 못했습니다");

  const LocalTime t = localTime();
  rngState ^= unsigned(t.second + t.minute * 60 + t.hour * 3600 + t.day * 86400) * 2654435761u;
  if (!rngState) rngState = 1;
  state = TITLE;
  anim = 0;
  player.playAnimation("Idle", true);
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

  if (state == PLAY) {
    play(dt);
  } else {
    camYaw = wrapPi(camYaw + dt * 0.12f);  // 쉬는 동안에는 천천히 둘러본다
    lastPointerX = p.x;
    vx = vz = 0;
    if (anim != 0) {
      anim = 0;
      player.playAnimation("Idle", true);
      player.setAnimationSpeed(1);
    }
  }
  updateCamera(dt);
  update3D(dt);

  if (state == PLAY) {
    bool waiting = false;
    for (int i = 0; i < NTABLE; i++) {
      if (tables[i].st != 1) continue;
      waiting = true;
      drawOrderBubble(tables[i]);
    }
    if (waiting && carry == 0) drawPadHint();
  }
  if (state != TITLE) {
    drawHud();
    drawPopups(dt);
  }
  if (state == TITLE) drawTitle();
  else if (state == OVER) drawOver();
}
