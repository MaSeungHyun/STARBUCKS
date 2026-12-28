// hyreal.h — Hyreal 런타임 스크립트 API (C++).
// 에디터가 프로젝트의 src 폴더에 써 넣고, 런타임을 시작할 때마다 최신 내용으로 되돌린다. 고치지 않는다.
//
// src 폴더의 .cpp 파일을 모두 함께 컴파일해 (Emscripten, C++20, 예외·RTTI 없음) 런타임 동안 실행한다.
// 프로젝트 전체에서 아래 두 함수를 한 번씩 정의한다 (둘 다 없어도 된다):
//
//   #include "hyreal.h"
//   using namespace hyreal;
//
//   void start() {}             // 런타임을 시작할 때 한 번
//   void update(float dt) {     // 매 프레임. dt는 지난 프레임부터 흐른 시간 (초)
//     if (Entity box = scene::find("Box")) box.setRotation({0, float(time()) * 90, 0});
//     ui::fillColor("#fff");
//     ui::font("600 24px system-ui");
//     ui::fillText("Hello", 24, 40);
//     if (ui::Node speed = ui::find("Speed")) speed.setText("120");   // 씬에 겹친 2D 씬의 노드
//   }
//
// 오브젝트마다 따로 도는 스크립트는 Script를 상속해 HYREAL_SCRIPT로 등록하고, 에디터에서 오브젝트에
// "스크립트" 컴포넌트를 더해 그 이름을 적는다. 같은 스크립트를 여러 오브젝트에 붙여도 된다:
//
//   struct Player : Script {
//     float speed = 4;
//     void start() override { speed = number("speed", 4); }     // 컴포넌트에 적은 값. 없으면 4
//     void update(float dt) override {
//       entity.move({key("KeyD") ? speed : 0, 0, 0});            // 캐릭터 컨트롤러가 있어야 움직인다
//       if (key("Space")) entity.jump();
//     }
//     void onTrigger(Entity other) override { log("닿았다"); }   // 트리거에 들어왔거나, 이 트리거에 무언가 들어왔다
//   };
//   HYREAL_SCRIPT(Player)
//
// 스크립트가 움직이거나 숨긴 것은 런타임이 끝나면 시작하기 전으로 돌아가고, 씬 파일에 남지 않는다.
// printf / puts 로 쓴 글은 에디터의 출력 로그에 나온다.
#pragma once

#include <string>

void start() __attribute__((export_name("start")));
void update(float dt) __attribute__((export_name("update")));

#define HYREAL_IMPORT(name) __attribute__((import_module("hyreal"), import_name(#name)))
extern "C" {
HYREAL_IMPORT(find) int gc_find(const char* name);
HYREAL_IMPORT(get_position) void gc_get_position(int id, float* xyz);
HYREAL_IMPORT(get_rotation) void gc_get_rotation(int id, float* xyz);
HYREAL_IMPORT(get_scale) void gc_get_scale(int id, float* xyz);
HYREAL_IMPORT(get_visible) int gc_get_visible(int id);
HYREAL_IMPORT(set_position) void gc_set_position(int id, float x, float y, float z);
HYREAL_IMPORT(set_rotation) void gc_set_rotation(int id, float x, float y, float z);
HYREAL_IMPORT(set_scale) void gc_set_scale(int id, float x, float y, float z);
HYREAL_IMPORT(set_visible) void gc_set_visible(int id, int visible);
HYREAL_IMPORT(sound) void gc_sound(int id, int play);
HYREAL_IMPORT(sound_volume) void gc_sound_volume(int id, float volume);
HYREAL_IMPORT(camera) void gc_camera(int id);
HYREAL_IMPORT(animate) void gc_animate(int id, const char* clip, int loop);
HYREAL_IMPORT(animate_stop) void gc_animate_stop(int id);
HYREAL_IMPORT(animate_speed) void gc_animate_speed(int id, float speed);
HYREAL_IMPORT(anim_param) void gc_anim_param(int id, const char* name, float value);
HYREAL_IMPORT(move) void gc_move(int id, float x, float y, float z);
HYREAL_IMPORT(jump) void gc_jump(int id);
HYREAL_IMPORT(grounded) int gc_grounded(int id);
HYREAL_IMPORT(spawn) int gc_spawn(const char* prefab, float x, float y, float z);
HYREAL_IMPORT(destroy) void gc_destroy(int id);
HYREAL_IMPORT(script_count) int gc_script_count();
HYREAL_IMPORT(script_entity) int gc_script_entity(int index);
HYREAL_IMPORT(script_name) int gc_script_name(int index, char* text, int capacity);
HYREAL_IMPORT(script_number) float gc_script_number(int index, const char* name, float fallback);
HYREAL_IMPORT(script_text) int gc_script_text(int index, const char* name, char* text, int capacity);
HYREAL_IMPORT(script_missing) void gc_script_missing(int index);
HYREAL_IMPORT(time) double gc_time();
HYREAL_IMPORT(width) float gc_width();
HYREAL_IMPORT(height) float gc_height();
HYREAL_IMPORT(key) int gc_key(const char* code);
HYREAL_IMPORT(pointer) int gc_pointer(float* xy);
HYREAL_IMPORT(log) void gc_log(const char* text);
HYREAL_IMPORT(ui_find) int gc_ui_find(const char* name);
HYREAL_IMPORT(ui_node_get) float gc_ui_node_get(int node, int field);
HYREAL_IMPORT(ui_node_set) void gc_ui_node_set(int node, int field, float value);
HYREAL_IMPORT(ui_node_set_text) void gc_ui_node_set_text(int node, int field, const char* text);
HYREAL_IMPORT(local_time) void gc_local_time(int* fields);

HYREAL_IMPORT(ui_save) void gc_ui_save();
HYREAL_IMPORT(ui_restore) void gc_ui_restore();
HYREAL_IMPORT(ui_translate) void gc_ui_translate(float x, float y);
HYREAL_IMPORT(ui_rotate) void gc_ui_rotate(float radians);
HYREAL_IMPORT(ui_scale) void gc_ui_scale(float x, float y);
HYREAL_IMPORT(ui_begin_path) void gc_ui_begin_path();
HYREAL_IMPORT(ui_close_path) void gc_ui_close_path();
HYREAL_IMPORT(ui_move_to) void gc_ui_move_to(float x, float y);
HYREAL_IMPORT(ui_line_to) void gc_ui_line_to(float x, float y);
HYREAL_IMPORT(ui_arc) void gc_ui_arc(float x, float y, float radius, float from, float to, int counterclockwise);
HYREAL_IMPORT(ui_rect) void gc_ui_rect(float x, float y, float width, float height);
HYREAL_IMPORT(ui_round_rect) void gc_ui_round_rect(float x, float y, float width, float height, float radius);
HYREAL_IMPORT(ui_fill) void gc_ui_fill();
HYREAL_IMPORT(ui_stroke) void gc_ui_stroke();
HYREAL_IMPORT(ui_clip) void gc_ui_clip();
HYREAL_IMPORT(ui_fill_rect) void gc_ui_fill_rect(float x, float y, float width, float height);
HYREAL_IMPORT(ui_fill_color) void gc_ui_fill_color(const char* color);
HYREAL_IMPORT(ui_stroke_color) void gc_ui_stroke_color(const char* color);
HYREAL_IMPORT(ui_line_width) void gc_ui_line_width(float width);
HYREAL_IMPORT(ui_line_cap) void gc_ui_line_cap(int cap);
HYREAL_IMPORT(ui_alpha) void gc_ui_alpha(float alpha);
HYREAL_IMPORT(ui_shadow) void gc_ui_shadow(const char* color, float blur);
HYREAL_IMPORT(ui_font) void gc_ui_font(const char* font);
HYREAL_IMPORT(ui_letter_spacing) void gc_ui_letter_spacing(float pixels);
HYREAL_IMPORT(ui_text_align) void gc_ui_text_align(int align);
HYREAL_IMPORT(ui_text_baseline) void gc_ui_text_baseline(int baseline);
HYREAL_IMPORT(ui_fill_text) void gc_ui_fill_text(const char* text, float x, float y);
HYREAL_IMPORT(ui_text_width) float gc_ui_text_width(const char* text);
HYREAL_IMPORT(ui_linear_gradient) int gc_ui_linear_gradient(float x0, float y0, float x1, float y1);
HYREAL_IMPORT(ui_radial_gradient) int gc_ui_radial_gradient(float x0, float y0, float r0, float x1, float y1, float r1);
HYREAL_IMPORT(ui_gradient_stop) void gc_ui_gradient_stop(int gradient, float offset, const char* color);
HYREAL_IMPORT(ui_fill_gradient) void gc_ui_fill_gradient(int gradient);
HYREAL_IMPORT(ui_stroke_gradient) void gc_ui_stroke_gradient(int gradient);
}
#undef HYREAL_IMPORT

namespace hyreal {

struct Vec3 {
  float x = 0, y = 0, z = 0;
};

/// 씬의 오브젝트 하나. 위치·회전(도)·스케일은 씬 파일처럼 부모 기준이다.
/// 찾지 못한 것은 false로 평가되고, 그것에 대한 호출은 아무 일도 하지 않는다.
struct Entity {
  int id = 0;
  explicit operator bool() const { return id != 0; }

  Vec3 position() const { Vec3 v; gc_get_position(id, &v.x); return v; }
  Vec3 rotation() const { Vec3 v; gc_get_rotation(id, &v.x); return v; }
  Vec3 scale() const { Vec3 v{1, 1, 1}; gc_get_scale(id, &v.x); return v; }
  bool visible() const { return gc_get_visible(id) != 0; }
  void setPosition(Vec3 v) const { gc_set_position(id, v.x, v.y, v.z); }
  void setRotation(Vec3 v) const { gc_set_rotation(id, v.x, v.y, v.z); }
  void setScale(Vec3 v) const { gc_set_scale(id, v.x, v.y, v.z); }
  void setVisible(bool visible) const { gc_set_visible(id, visible); }

  /// 오디오 소스 컴포넌트의 소리를 처음부터 튼다 / 멈춘다. 오디오 소스가 없으면 아무 일도 하지 않는다.
  void playSound() const { gc_sound(id, 1); }
  void stopSound() const { gc_sound(id, 0); }
  /// 오디오 소스의 음량 (0~1).
  void setVolume(float volume) const { gc_sound_volume(id, volume); }

  /// 이 오브젝트의 카메라를 활성 카메라로 삼아 화면을 그 시점으로 바꾼다 (후처리와 3D 음향을 듣는 자리도 따라간다).
  /// 카메라 컴포넌트가 없거나 숨겨져 있으면 아무 일도 하지 않는다. 한 프레임에 여러 번 부르면 마지막 것을 따른다.
  void setActiveCamera() const { gc_camera(id); }

  /// 애니메이터의 클립을 튼다. 이미 틀고 있는 클립이면 이어서 트고, 끝났거나 멈춘 클립이면 처음부터 튼다.
  /// 이름이 비어 있으면 처음 클립이다. 반복은 컴포넌트에 적은 대로 하고, `loop`를 주면 그대로 따른다.
  void playAnimation(const char* clip = "") const { gc_animate(id, clip, -1); }
  void playAnimation(const char* clip, bool loop) const { gc_animate(id, clip, loop ? 1 : 0); }
  /// 애니메이션을 지금 자세로 멈춘다.
  void stopAnimation() const { gc_animate_stop(id); }
  /// 애니메이션의 빠르기 (1: 본래대로, 음수: 거꾸로).
  void setAnimationSpeed(float speed) const { gc_animate_speed(id, speed); }
  /// 애니메이션 컨트롤러(.controller)의 파라미터를 바꾼다. 컨트롤러는 조건이 맞는 전환을 따라 다른 상태의 클립으로 넘어간다.
  /// 컨트롤러에 없는 이름이면 아무 일도 하지 않는다.
  void setAnimationNumber(const char* name, float value) const { gc_anim_param(id, name, value); }
  void setAnimationBool(const char* name, bool value) const { gc_anim_param(id, name, value ? 1.0f : 0.0f); }
  /// 트리거를 당긴다. 그것을 조건으로 쓰는 전환이 한 번 넘어가면 꺼진다.
  void triggerAnimation(const char* name) const { gc_anim_param(id, name, 1.0f); }

  /// 캐릭터 컨트롤러를 이 속도(월드, m/초)로 걷게 한다. 다시 부를 때까지 이어지고, 위아래(y)는 쓰지 않는다.
  void move(Vec3 velocity) const { gc_move(id, velocity.x, velocity.y, velocity.z); }
  /// 캐릭터 컨트롤러가 땅을 딛고 있으면 뛰어오른다.
  void jump() const { gc_jump(id); }
  /// 캐릭터 컨트롤러가 땅을 딛고 있는가.
  bool grounded() const { return gc_grounded(id) != 0; }

  /// scene::spawn으로 만든 것을 없앤다. 그 안의 오브젝트와 거기 붙은 스크립트도 이번 프레임이 끝날 때 함께 없어진다.
  /// 씬에 처음부터 있던 것은 없애지 못한다 (setVisible(false)를 쓴다).
  void destroy() const { gc_destroy(id); }
};

namespace scene {
/// 그 이름을 가진 첫 오브젝트. 런타임을 시작할 때 씬에 있던 것만 찾는다.
inline Entity find(const char* name) { return Entity{gc_find(name)}; }
/// 프리팹(.prefab, 리소스 폴더 기준 경로. 예: "prefabs/bullet.prefab")을 그 자리에 하나 만든다.
/// 돌려받은 오브젝트는 바로 옮기거나 돌릴 수 있고, 화면에는 파일을 읽은 뒤(보통 다음 몇 프레임 안)에 나타난다.
/// 프리팹에 붙어 있던 스크립트는 나타날 때 start()가 불린다. 파일이 없으면 로그에 알리고 아무것도 만들지 않는다.
/// 에디터의 런타임과 네이티브 플레이어 모두에서 만든다. 다만 C++ 플레이어에서는 만든 것의 2D 화면이 아직 돌지 않는다.
inline Entity spawn(const char* prefab, Vec3 position = {}) { return Entity{gc_spawn(prefab, position.x, position.y, position.z)}; }
}  // namespace scene

/// 런타임을 시작한 뒤 흐른 시간 (초).
inline double time() { return gc_time(); }
/// 뷰포트의 크기 (px). ui의 좌표도 이 크기를 따른다.
inline float width() { return gc_width(); }
inline float height() { return gc_height(); }
/// 키가 눌려 있는가. `code`는 KeyboardEvent.code다: "ArrowUp", "KeyW", "Space", "Digit1" …
inline bool key(const char* code) { return gc_key(code) != 0; }
/// 마우스(왼쪽 버튼)나 손가락(처음 댄 하나). 자리는 ui의 좌표와 같은 뷰포트의 px이다.
/// `pressed`와 `released`는 누르거나 뗀 뒤의 첫 update()에서만 참이다. 프레임 사이에 눌렀다 뗀 짧은 터치도 둘 다 참으로 알린다.
/// `pressed`인 프레임의 자리는 누른 자리다.
struct Pointer {
  float x = 0, y = 0;
  bool down = false, pressed = false, released = false;
};
inline Pointer pointer() {
  Pointer p;
  const int state = gc_pointer(&p.x);
  p.down = state & 1;
  p.pressed = state & 2;
  p.released = state & 4;
  return p;
}
/// 에디터의 출력 로그에 한 줄을 쓴다.
inline void log(const char* text) { gc_log(text); }

struct LocalTime {
  int year, month, day, hour, minute, second;
  /// 0 = 일요일.
  int weekday;
};
inline LocalTime localTime() { LocalTime t{}; gc_local_time(&t.year); return t; }

/// 뷰포트 위에 겹쳐 그리는 2D 화면 (HTML 캔버스와 같은 방식).
/// 매 프레임 update() 앞에서 깨끗이 지워지고 그리기 상태도 처음으로 돌아가므로, 보일 것을 매번 다시 그린다.
/// 좌표는 px이고 왼쪽 위가 (0, 0)이다. 각도는 라디안이고 0이 오른쪽, 시계 방향으로 커진다.
/// 색은 CSS 색이다: "#4cc2ff", "rgba(255,255,255,.5)" …
namespace ui {
enum class Cap { Butt, Round, Square };
enum class Align { Left, Center, Right };
enum class Baseline { Alphabetic, Top, Middle, Bottom };

inline void save() { gc_ui_save(); }
inline void restore() { gc_ui_restore(); }
inline void translate(float x, float y) { gc_ui_translate(x, y); }
inline void rotate(float radians) { gc_ui_rotate(radians); }
inline void scale(float x, float y) { gc_ui_scale(x, y); }

inline void beginPath() { gc_ui_begin_path(); }
inline void closePath() { gc_ui_close_path(); }
inline void moveTo(float x, float y) { gc_ui_move_to(x, y); }
inline void lineTo(float x, float y) { gc_ui_line_to(x, y); }
inline void arc(float x, float y, float radius, float from, float to, bool counterclockwise = false) {
  gc_ui_arc(x, y, radius, from, to, counterclockwise);
}
inline void rect(float x, float y, float width, float height) { gc_ui_rect(x, y, width, height); }
inline void roundRect(float x, float y, float width, float height, float radius) {
  gc_ui_round_rect(x, y, width, height, radius);
}
inline void fill() { gc_ui_fill(); }
inline void stroke() { gc_ui_stroke(); }
/// 이제부터 지금의 경로 안쪽에만 그린다 (restore()로 푼다).
inline void clip() { gc_ui_clip(); }
inline void fillRect(float x, float y, float width, float height) { gc_ui_fill_rect(x, y, width, height); }

inline void fillColor(const char* color) { gc_ui_fill_color(color); }
inline void strokeColor(const char* color) { gc_ui_stroke_color(color); }
inline void lineWidth(float width) { gc_ui_line_width(width); }
inline void lineCap(Cap cap) { gc_ui_line_cap(int(cap)); }
/// 이제부터 그리는 것의 불투명도 (0~1).
inline void alpha(float alpha) { gc_ui_alpha(alpha); }
/// 그리는 것 둘레로 번지는 빛. 끄려면 noShadow().
inline void shadow(const char* color, float blur) { gc_ui_shadow(color, blur); }
inline void noShadow() { gc_ui_shadow("transparent", 0); }

/// CSS의 font 값: "600 48px system-ui", "24px monospace" …
inline void font(const char* font) { gc_ui_font(font); }
inline void letterSpacing(float pixels) { gc_ui_letter_spacing(pixels); }
inline void textAlign(Align align) { gc_ui_text_align(int(align)); }
inline void textBaseline(Baseline baseline) { gc_ui_text_baseline(int(baseline)); }
inline void fillText(const char* text, float x, float y) { gc_ui_fill_text(text, x, y); }
/// 지금 글꼴로 썼을 때의 너비 (px).
inline float textWidth(const char* text) { return gc_ui_text_width(text); }

/// 색이 점점 바뀌는 칠. 만든 프레임 안에서만 쓸 수 있다.
struct Gradient {
  int id = 0;
  /// `offset`(0~1) 자리의 색.
  const Gradient& stop(float offset, const char* color) const {
    gc_ui_gradient_stop(id, offset, color);
    return *this;
  }
};
inline Gradient linearGradient(float x0, float y0, float x1, float y1) {
  return Gradient{gc_ui_linear_gradient(x0, y0, x1, y1)};
}
inline Gradient radialGradient(float x0, float y0, float r0, float x1, float y1, float r1) {
  return Gradient{gc_ui_radial_gradient(x0, y0, r0, x1, y1, r1)};
}
inline void fillGradient(Gradient gradient) { gc_ui_fill_gradient(gradient.id); }
inline void strokeGradient(Gradient gradient) { gc_ui_stroke_gradient(gradient.id); }

struct Vec2 {
  float x = 0, y = 0;
};

/// 씬에 겹친 2D 씬(res/scenes/*.gcp, "type": "2d")의 노드 하나. 에디터의 2D 씬 편집기에서 놓은 것이다.
/// 길이는 그 2D 씬의 기준 해상도의 px이고 (뷰포트의 px이 아니다), 위치는 노드의 기준점(anchor)에서 잰 것이다.
/// 노드는 위의 그리기 함수들로 그린 것보다 아래에 놓인다. 바꾼 값은 다음 프레임부터 보이고, 런타임이 끝나면 돌아간다.
/// 찾지 못한 것은 false로 평가되고, 그것에 대한 호출은 아무 일도 하지 않는다.
struct Node {
  int id = 0;
  explicit operator bool() const { return id != 0; }

  Vec2 position() const { return {gc_ui_node_get(id, 0), gc_ui_node_get(id, 1)}; }
  Vec2 size() const { return {gc_ui_node_get(id, 2), gc_ui_node_get(id, 3)}; }
  /// 가운데 둘레의 회전 (도, 시계 방향).
  float rotation() const { return gc_ui_node_get(id, 4); }
  float opacity() const { return gc_ui_node_get(id, 5); }
  /// 게이지(arc)의 채워진 비율 (0~1).
  float value() const { return gc_ui_node_get(id, 6); }
  bool visible() const { return gc_ui_node_get(id, 7) != 0; }

  void setPosition(float x, float y) const { gc_ui_node_set(id, 0, x); gc_ui_node_set(id, 1, y); }
  void setSize(float width, float height) const { gc_ui_node_set(id, 2, width); gc_ui_node_set(id, 3, height); }
  void setRotation(float degrees) const { gc_ui_node_set(id, 4, degrees); }
  void setOpacity(float opacity) const { gc_ui_node_set(id, 5, opacity); }
  void setValue(float value) const { gc_ui_node_set(id, 6, value); }
  void setVisible(bool visible) const { gc_ui_node_set(id, 7, visible ? 1.0f : 0.0f); }
  /// 글자(text) 노드의 글. "\n"으로 줄을 바꾼다.
  void setText(const char* text) const { gc_ui_node_set_text(id, 0, text); }
  /// CSS 색: "#4cc2ff", "rgba(255,255,255,.5)" …
  void setColor(const char* color) const { gc_ui_node_set_text(id, 1, color); }
};
/// 그 이름을 가진 첫 노드. 런타임을 시작할 때 씬에 겹쳐 있던 2D 씬에서만 찾는다.
inline Node find(const char* name) { return Node{gc_ui_find(name)}; }
}  // namespace ui

/// 오브젝트에 붙는 스크립트. 파일 맨 위의 설명을 보라.
struct Script {
  /// 이 스크립트가 붙은 오브젝트.
  Entity entity;

  virtual ~Script() = default;

  virtual void start() {}
  virtual void update(float dt) { (void)dt; }
  virtual void onTrigger(Entity other) { (void)other; }

 protected:
  // 컴포넌트에 적은 값을 이름으로 읽는다. 생성자에서는 아직 읽을 수 없으니 start()에서 읽는다.
  float number(const char* name, float fallback = 0) const { return gc_script_number(index_, name, fallback); }
  std::string text(const char* name, const char* fallback = "") const {
    int length = gc_script_text(index_, name, nullptr, 0);
    if (length < 0) return fallback;
    std::string value(static_cast<size_t>(length), '\0');
    gc_script_text(index_, name, value.data(), length + 1);
    return value;
  }
  /// 값에 적은 이름의 오브젝트.
  Entity object(const char* name) const { return scene::find(text(name).c_str()); }

 private:
  int index_ = -1;
  Script* next_ = nullptr;
  friend struct ScriptHost;
};

/// 등록한 스크립트와 만든 것들의 목록. 런타임이 쓴다.
struct ScriptHost {
  struct Type {
    const char* name;
    Script* (*make)();
    Type* next;
    Type(const char* name, Script* (*make)()) : name(name), make(make), next(types) { types = this; }
  };
  static inline Type* types = nullptr;
  static inline Script* first = nullptr;

  /// 지금까지 살펴본 스크립트 컴포넌트의 수. 런타임 도중에 생긴 것은 그 뒤의 번호를 받는다.
  static inline int seen = 0;

  /// 아직 만들지 않은 스크립트 컴포넌트들을 만들고 시작한다. 런타임을 시작할 때와, 프리팹이 만들어질 때마다 불린다.
  static void start() {
    Script** last = &first;
    while (*last) last = &(*last)->next_;
    Script** fresh = last;
    for (int index = seen; index < gc_script_count(); index++) {
      std::string name(static_cast<size_t>(gc_script_name(index, nullptr, 0)), '\0');
      gc_script_name(index, name.data(), int(name.size()) + 1);
      Type* type = types;
      while (type && name != type->name) type = type->next;
      if (!type) {
        gc_script_missing(index);
        continue;
      }
      Script* script = type->make();
      script->entity = Entity{gc_script_entity(index)};
      script->index_ = index;
      *last = script;
      last = &script->next_;
    }
    seen = gc_script_count();
    // 모두 만든 뒤에 시작해, start()에서 서로를 찾을 수 있게 한다.
    for (Script* script = *fresh; script; script = script->next_) script->start();
  }
  /// 없어진 오브젝트에 붙어 있던 스크립트들을 치운다. 런타임이 프레임 사이에 부른다.
  static void destroyed(int entity) {
    for (Script** link = &first; *link;) {
      Script* script = *link;
      if (script->entity.id != entity) {
        link = &script->next_;
        continue;
      }
      *link = script->next_;
      delete script;
    }
  }
  static void update(float dt) {
    for (Script* script = first; script; script = script->next_) script->update(dt);
  }
  static void trigger(int trigger, int other) {
    for (Script* script = first; script; script = script->next_) {
      if (script->entity.id == trigger) script->onTrigger(Entity{other});
      else if (script->entity.id == other) script->onTrigger(Entity{trigger});
    }
  }
};

}  // namespace hyreal

/// 스크립트를 이름으로 등록한다. .cpp 파일에서 이름공간 밖에, 스크립트마다 한 번 쓴다.
#define HYREAL_SCRIPT(Name) \
  static ::hyreal::ScriptHost::Type hyreal_script_##Name{#Name, []() -> ::hyreal::Script* { return new Name(); }};

extern "C" {
__attribute__((used, export_name("gc_scripts_start"))) inline void gc_scripts_start() { hyreal::ScriptHost::start(); }
__attribute__((used, export_name("gc_scripts_update"))) inline void gc_scripts_update(float dt) {
  hyreal::ScriptHost::update(dt);
}
__attribute__((used, export_name("gc_scripts_trigger"))) inline void gc_scripts_trigger(int trigger, int other) {
  hyreal::ScriptHost::trigger(trigger, other);
}
__attribute__((used, export_name("gc_scripts_destroyed"))) inline void gc_scripts_destroyed(int entity) {
  hyreal::ScriptHost::destroyed(entity);
}
}

// 예전 이름(Grapicar)으로 쓴 스크립트도 고치지 않고 빌드되게 한다.
namespace grapicar = hyreal;
#define GRAPICAR_SCRIPT(Name) HYREAL_SCRIPT(Name)
