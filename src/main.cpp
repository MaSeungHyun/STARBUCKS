// 비바 바리스타 — 카운터 안에서 손님의 주문을 받아 음료를 만드는 게임.
// 음료마다 마킹 → 제조순서 → 유의사항(O/X)을 차례로 맞히면 완성된다 (유의사항이 없는 음료는 제조순서에서 끝난다). 문제는 recipes.h(RECIPES.md를 옮긴 표)에서 나온다.
// 제조순서는 재료를 분류(물·얼음, 우유, 시럽 …) 탭에서 골라 넣는다. 재료를 누르면 그 재료의 기준선, 수량(샷·펌프 수),
// 1펌프 용량과 계량(ml)을 이어서 고른다. 어느 재료에도 붙지 않는 수량만 따로 수량 단계로 남는다.
// 영업(손님이 온다), 연습(시간 제한 없이 손님이 온다), 학습(메뉴판에서 고른 음료를 만든다) 세 가지로 한다.
// 시작하면 먼저 바리스타가 가까이에서 인사하고(INTRO) 타이틀로 넘어간다.
//
// 씬(res/scenes/main.gcp)의 오브젝트 이름:
//   Usagi                 바리스타 (애니메이션 Idle / Jump)
//   UsagiOutfit           바리스타의 앞치마·모자·이름표 (Usagi와 같은 자리에 맞춰 움직인다)
//   CamRig > MainCamera   카운터 안쪽에서 손님 쪽을 보는 카메라
//   Cust1 ~ Cust14        손님 (1·3은 우사기, 2·4는 쿠리만쥬, 5·6은 노란 패딩 친구, 7·8은 치이카와, 9·10은 랏코, 11·12는 트리 우사기, 13·14는 유령 우사기 모델. 애니메이션 Idle / Run)
//   GhostLight, GhostDome 유령 우사기가 나타날 때 들고 오는 조명과 그 빛의 반구 (평소에는 숨긴다)
//   Cust1Cup ~ Cust14Cup  예전에 손님이 받아 가던 컵 (지금은 쓰지 않고 늘 숨긴다)
//   MakeCup, MakeCupBand, MakeCupLid   만들고 있는 컵
//   SfxArrive, SfxWrong, SfxLeave, SfxOver   효과음 (오디오 소스). 배경 음악은 Music이 스스로 튼다
#include "hyreal.h"

#include <cmath>
#include <cstdio>
#include <cstring>
#include <string>

#include "recipes.h"
#include "fill_palette.h"

using namespace hyreal;

namespace {

const float PI = 3.14159265f;
const char* FONT = "system-ui, 'Malgun Gothic', sans-serif";

// ---------------------------------------------------------------- 조절값

// 카메라. start()에서 씬의 CamRig / MainCamera에 그대로 넣는다. 시야각만은 씬의 MainCamera(fov)와 맞춰 둔다.
// 손님(키 1 m)이 카운터(1.08 m) 너머로 보이도록 높은 데서 내려다본다.
const float CAM_X = -2.6f, CAM_Y = 3.5f, CAM_Z = -5.9f, CAM_PITCH = -34.0f, CAM_FOV = 55.0f;
// 세로 화면은 좌우가 좁고 아래 절반을 패널이 덮는다. 더 뒤에서 덜 숙여 보아, 바리스타와 손님이 패널 위쪽에 함께 들어오게 한다
// 높이는 가로와 같게 둔다: 3.8 m쯤에 낮은 천장이 있어, 더 올리면 카메라가 그 위로 들어가 화면이 가려진다
const float PORT_CAM_X = -2.0f, PORT_CAM_Y = 3.5f, PORT_CAM_Z = -7.8f, PORT_CAM_PITCH = -28.5f;

const float USAGI_X = -2.6f, USAGI_Y = 0.641f, USAGI_Z = -3.0f;  // 발판(0.35 m) 위. 0.291은 모델의 발 높이
const float JUMP_TIME = 0.85f;
const float COUNTER_Y = 1.08f;                                   // 매장 모델의 카운터 윗면
const float CUP_X = -1.95f, CUP_Z = -2.15f;                      // 만드는 컵을 놓는 자리
const float SERVE_Z = -1.6f;                                     // 손님에게 내주는 자리 (카운터 앞쪽 끝)
const float NEXT_CUSTOMER = 3.0f;                                // 줄에 자리가 난 뒤 다음 손님이 들어오기까지 (초)
const float LEAVE_SIDE = 0.5f;                                   // 나가는 손님이 들어오는 길에서 비켜 가는 정도 (m, 문 쪽으로)
const float QUEUE_GAP = 1.8f;                                    // 줄 선 손님과 앞 손님 사이 (m). 걸어 들어오는 길 위에 선다
const int NSLOT = 3;
const float SLOT_X[NSLOT] = {-2.5f, -3.6f, -1.4f};
const float SLOT_Z = -0.45f;
const float DOOR_X = 0.8f, DOOR_Z = 6.0f, AISLE_Z = -0.1f;       // 손님이 드나드는 길
// 손님은 우사기, 쿠리만쥬, 노란 패딩 친구, 치이카와, 랏코, 트리 우사기 모델이다. 모두 우사기와 같은 뼈대·클립 이름을 쓴다. kuri_rigged.glb와 friend_rigged.glb는
// 크기, 발 높이, 바라보는 쪽까지 우사기에 맞췄고, chiikawa_rigged.glb, rakko_rigged.glb, tree_usagi_rigged.glb, ghost_usagi_rigged.glb는 원점만 발바닥에 두었다 (KIND_FEET)
const float CUST_SPEED = 2.3f, CUST_SCALE = 0.9f;  // 바리스타(0.6)보다 조금 크다
const float MODEL_FEET = 0.485f;  // 스케일 1일 때 모델의 발이 바닥에 닿는 높이 (0.291 / 0.6)
const int MAX_HEARTS = 5;

const char* SIZE_NAME[4][4] = {{"Short", "Tall", "Grande", "Venti"}, {"Tall", "Grande", "Venti", ""}, {"Grande", "", "", ""}, {"", "", "", ""}};
const char* SIZE_SERIES[4] = {"S/T/G/V", "T/G/V", "G", ""};
const int SIZE_COUNT[4] = {4, 3, 1, 1};

// ---------------------------------------------------------------- 상태

enum State { INTRO, TITLE, MENU, PLAY, OVER };  // INTRO: 처음에 바리스타가 인사하는 장면
State state = INTRO;
bool practice = false;  // 연습: 손님이 기다려 주고 하트가 줄지 않는다
bool study = false;     // 학습: 손님 없이, 메뉴판(MENU)에서 고른 음료 하나를 만든다
int studyTab = 0, studyDrink = -1;
const int MAXDRINK = 160;
int studyResult[MAXDRINK] = {};  // 0 아직, 1 실수 없이 완성, 2 실수하고 완성
char studyMsg[160] = "";

int hearts = MAX_HEARTS, score = 0, best = 0, combo = 0, served = 0, perfect = 0, lost = 0;
int asked = 0, correct = 0;
float elapsed = 0, spawnTimer = 0, clock_ = 0;
bool cleared[MAXDRINK] = {};  // 이번 영업에서 실수 없이 완성한 메뉴 (다시 주문에 나오지 않는다)
int shown[MAXDRINK] = {};     // 이번 영업에서 주문에 나온 횟수
int arrivals = 0;

struct Cust {
  Entity e, cup;
  bool active = false;
  int st = 0;  // 0 들어오는 중, 1 주문하고 기다리는 중, 2 나가는 중, 3 줄에서 기다리는 중
  int slot = -1, leg = 0, order = 0, anim = -1;  // anim: 0 Idle, 1 Run
  const Drink* d = nullptr;
  int size = 0;
  float patience = 0, maxPatience = 1;
  float x = 0, z = 0, yaw = 180, phase = 0;
  bool happy = false;
  bool show = false;    // 유령 우사기의 첫 등장: 불이 꺼지고 카운터 앞에 나타났다가 그 자리에서 사라진다
  float ghostT = 0;     // 첫 등장 때만: 나타나기 시작한 뒤(st 0), 사라지기 시작한 뒤(st 2) 지난 시간 (초)
  bool queued = false;  // 앞 손님 뒤에 줄을 서 있다 (st 3: 줄에서 기다리는 중). 카운터가 비면 앞으로 나와 주문한다
};
const int NCUST = 14;
Cust cust[NCUST];
// Cust1~Cust14가 쓰는 모델 종류 (씬의 asset과 맞춘다): 0 우사기, 1 쿠리만쥬, 2 노란 패딩 친구, 3 치이카와, 4 랏코, 5 트리 옷을 입은 우사기, 6 유령 옷을 입은 우사기. 종류마다 두 명씩
const int NKIND = 7;
const int CUST_KIND[NCUST] = {0, 1, 0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6};
// 종류마다, 스케일 1일 때 모델의 원점에서 발바닥까지의 높이. 치이카와, 랏코, 트리 우사기, 유령 우사기는 원점이 발바닥(바닥)에 있다
const float KIND_FEET[NKIND] = {MODEL_FEET, MODEL_FEET, MODEL_FEET, 0.0f, 0.0f, 0.0f, 0.0f};
int slotOwner[NSLOT] = {-1, -1, -1};
// 유령 우사기는 줄을 서지 않는다. 매장이 비었을 때만, 불이 꺼진 뒤 카운터 앞에 조명을 들고 나타났다가 그 자리에서 사라진다
const int KIND_USAGI = 0;  // 기본 우사기는 바리스타와 같은 모습이라 손님으로는 오지 않는다 (Cust1, Cust3은 쓰지 않고 숨겨 둔다)
const int KIND_GHOST = 6;
const float GHOST_APPEAR = 1.5f, GHOST_FADE = 0.9f;  // 불이 깜빡이다 꺼지고 문 앞에 나타나기 시작할 때까지, 사라지는 데 걸리는 시간 (초)
const float GHOST_FRONT_Z = 5.0f, GHOST_FRONT_FLY = 1.3f;  // 세로 화면에서는 문이 화면 밖이라, 카운터 정면 안쪽에서 테이블 위로 날아온다
const float GHOST_FLY = 0.55f, GHOST_HOVER = 0.3f;   // 유령 우사기가 날아다닐 때와 서 있을 때 바닥에서 떠 있는 높이 (m)
const float GHOST_FLICKER = 0.9f;                    // 그중 처음에 불이 깜빡이는 시간 (초)
const int GHOST_BY = 2;                              // 손님이 이만큼 다녀갈 때까지 유령이 안 뽑혔으면 다음 차례는 유령이다 (연출을 꼭 한 번 보여 준다)
bool ghostWait = false;                              // 유령 우사기가 뽑혔다. 매장이 빌 때까지 다른 손님을 받지 않고 기다린다
bool ghostDone = false;                              // 불 꺼지는 연출은 한 판에 한 번, 유령 우사기가 처음 올 때만 한다. 그 뒤로는 다른 손님처럼 걸어와 줄을 선다
const float SHOCK_TIME = 1.5f;                       // 불이 꺼질 때 바리스타 머리 위에 "!!!"가 떠 있는 시간 (초)
float shockT = 0;                                    // 그 표시가 남은 시간
float ghostLift = GHOST_FLY;                         // 연출 중인 유령이 지금 떠 있는 높이 (m)
float dark = 0;                                      // 매장이 어두운 정도 (0 밝음 ~ 1 불 꺼짐)
float darkX = 0, darkY = 0;                          // 어둠 속에서 밝게 남는 자리 (디자인 px)
bool isGhost(int i) { return cust[i].show; }  // 지금 그 연출 중인 손님인가

enum Stage { ST_MARK, ST_BUILD, ST_QTY, ST_NOTE, ST_DONE };
const char* STAGE_NAME[4] = {"마킹", "제조순서", "수량", "유의사항"};
const int MAXOPT = 12;

// 제조순서에서 재료를 나누는 분류 (탭)
enum { ING_WATER, ING_MILK, ING_SHOT, ING_SYRUP, ING_SAUCE, ING_POWDER, ING_BASE, ING_TOP, ING_ACT, NGROUP };
const char* GROUP_NAME[NGROUP] = {"물·얼음", "우유", "샷·커피", "시럽", "소스·드리즐", "파우더", "베이스·티", "폼·토핑", "동작"};
const int MAXITEM = 64, GROUP_ITEMS = 6;  // GROUP_ITEMS: 한 분류에 보이는 재료 수 (가짜 재료로 채운다)

/// 재료를 누른 다음에 이어서 묻는 것 하나: 기준선, 수량, 1펌프 용량, 계량(ml).
struct Sub {
  std::string title, opt[6];
  int n = 0, answer = 0;
  bool plain = false;  // 제목이 온전한 글이라 앞에 재료 이름을 붙이지 않는다
};
const int MAXSUB = 4;
/// 제조순서의 한 단계를 재료와 추가 정보로 나눈 것.
struct StepInfo {
  std::string base;  // 재료 이름 ("상단선 정수물"의 "정수물")
  int nsub = 0;
  Sub sub[MAXSUB];
};

struct Work {
  bool on = false;
  int cust = -1;
  const Drink* d = nullptr;
  int size = 0;
  int stage = ST_MARK, idx = 0, mistakes = 0;
  int nopt = 0, answer = 0;
  std::string opt[MAXOPT], prompt;
  int next = 0, wrongHere = 0;
  // 제조순서: 단계마다의 재료와 추가 정보, 탭에 놓는 재료(진짜 + 가짜), 지금 연 탭
  StepInfo step[10];
  int nitem = 0, itemGroup[MAXITEM] = {};
  std::string item[MAXITEM];
  float itemFlash[MAXITEM] = {}, subFlash[6] = {};
  int tab = 0, pick = -1, subIdx = 0;  // pick: 추가 정보를 고르는 중인 재료 (-1이면 없다)
  bool qtyAsked[3] = {};               // 제조순서에서 묻는 수량 (수량 단계에서 건너뛴다)
  bool noteAsked[3] = {};              // 제조순서에서 묻는 유의사항 (양을 적은 것. O/X로 내지 않는다)
  const Note* note = nullptr;
  bool noteTruth = true;
  float fb = 0, fbAge = 0;  // 답을 고른 뒤 결과를 보여 주는 시간
  bool fbOk = false;
  std::string fbText;
};
Work work;

// 완성한 컵이 손님에게 가는 중 (0~1). -1이면 아니다
float flyT = -1, flyX = 0;
int flyCust = -1;

Entity player, outfit, outfitTilt, camRig, cam, makeCup, makeBand, makeLid, sfxArrive, sfxWrong, sfxLeave, sfxOver;
// 유령 우사기가 들고 오는 조명(GhostLight)과 그 빛이 닿는 반구(GhostDome), 그리고 그때 꺼 두는 매장 조명
const char* SHOP_LIGHTS[] = {"Sun", "SkyLight", "ShopLight1", "ShopLight2", "ShopLight3", "ShopLight4", "ShopLight5", "ShopLight6", "CounterLight", "BarLight"};
const int NSHOP_LIGHT = int(sizeof(SHOP_LIGHTS) / sizeof(SHOP_LIGHTS[0]));
Entity ghostLight, ghostDome, shopLight[NSHOP_LIGHT];
bool shopLit = true;
// 조명을 숨기거나 보이면 조명 개수가 바뀌어 그 순간 화면이 멈칫한다. 그래서 점 조명은 숨기지 않고 빛이 닿지 않는 먼 곳에 치워 둔다
// (해와 하늘빛은 자리와 상관없이 비추므로 숨긴다). 장면에서 꺼 둔 조명은 건드리지 않는다
const float LIGHT_AWAY = -500;
bool shopOn[NSHOP_LIGHT] = {};
Vec3 shopAt[NSHOP_LIGHT];
void lightShop(bool lit) {
  for (int i = 0; i < NSHOP_LIGHT; i++) {
    if (!shopOn[i]) continue;
    if (i < 2) shopLight[i].setVisible(lit);
    else shopLight[i].setPosition({shopAt[i].x, shopAt[i].y + (lit ? 0 : LIGHT_AWAY), shopAt[i].z});
  }
}
float faceYaw = 180, jumpT = 0;  // faceYaw: 바라보는 쪽 (도, +Z가 0)
int anim = -1;                   // 0 Idle, 2 Jump

// 앞치마·모자·이름표(UsagiOutfit)는 모델과 따로 있는 묶음이라, 매 프레임 바리스타의 자리와 방향에 맞춘다.
// 뼈대에도 붙어 있지 않아서, Jump 클립이 몸통 뼈를 움직이는 만큼 안쪽 묶음(UsagiOutfitTilt)을 따라 움직인다.
// 클립의 rootJoint 키(1/30초 간격, 0.85초)를 모델 좌표로 옮긴 값: 높이(스케일 1 기준 m)와 앞뒤 기울기(도).
const int JUMP_KEYS = 27;
const float JUMP_CLIP = 0.85f, ANIM_BLEND = 0.15f;  // ANIM_BLEND: 씬의 animator blend와 같다
const float JUMP_Y[JUMP_KEYS] = {0,0,0,0,0,0.0631,0.2575,0.4414,0.6075,0.749,0.8603,0.9368,0.9754,0.9746,0.9344,0.8565,0.7439,0.6013,0.4343,0.2498,0.0552,0,0,0,0,0,0};
const float JUMP_PITCH[JUMP_KEYS] = {0,-3.39,-6.41,-8.72,-10.05,0.52,2.11,3.61,4.97,6.13,7.04,7.67,7.98,7.98,7.65,7.01,6.09,4.92,3.55,2.04,0.45,-2.65,-5.57,-6.86,-6.12,-3.59,0};
float jumpClipT = 0, outfitY = 0, outfitPitch = 0;

// 시작 인사: 카메라를 바리스타 눈높이로 내려 가까이 보여 주고, 깡충 뛴 뒤 꾸벅 인사하고, 평소 자리로 올라간다.
const float INTRO_CAM_Y = 1.6f, INTRO_CAM_PITCH = -6.0f;  // 카메라의 X, Z는 평소와 같다
const float INTRO_HOP = 0.35f, INTRO_BOW = 1.4f, INTRO_PULL = 3.0f, INTRO_END = 3.9f;  // 초
const float BOW_DEG = 28.0f;
float camY = CAM_Y, camPitch = CAM_PITCH;  // 지금 카메라의 높이와 숙인 각도 (project가 쓴다)
float camX = CAM_X, camZ = CAM_Z;          // 지금 카메라의 자리 (세로 화면에서는 뒤로 물러난다)
float introT = 0, bowDeg = 0;
// 맨 처음: 씬의 "intro" 카메라로 매장을 바라보며 천천히 다가가다가, 어두워지는 사이에 직원 카메라(MainCamera)로 바꾼다
const float OPEN_FADE = 2.4f, OPEN_END = 3.0f, OPEN_IN = 0.5f;  // 초: 어두워지기 시작 / 카메라를 바꾸는 때 / 다시 밝아지는 시간
const float OPEN_START = 0.7f;                                   // 맨 처음 어둠에서 밝아지는 시간 (초)
const float OPEN_PUSH = 0.12f;                                   // 그동안 바리스타 쪽으로 다가가는 정도 (거리의 비율)
Entity introCam;
Vec3 introCamPos;
float openT = OPEN_END;
bool introHopped = false;

struct Popup {
  char text[48];
  float x, y, t;
  const char* color;
};
Popup popups[8];
char toast[96] = "";
float toastT = 0;

// 화면. 길이는 디자인 px이고 S를 곱하면 뷰포트 px이다. 가로 화면은 높이 1080(낮은 화면은 760), 세로 화면은 너비 480이 기준이다
float S = 1, W = 1920, H = 1080, mx = 0, my = 0;
bool portrait = false;  // 폰을 세워 든 것처럼 좁고 긴 화면
// 화면 방향에 맞는 카메라 자리
// 제조순서에서 재료를 담는 동안에는 컵에 집중한다: 컵을 비스듬히 위에서 내려다봐, 화면에 카운터 상판과 컵만 남는다.
// 상판은 z -2.45 ~ -1.2에 있어, 화면 위쪽 끝이 그 안에 들어오도록 높이와 각도를 잡았다. 컵은 패널 위쪽 가운데에 온다
const float CUP_CAM_X = -1.95f;
const float CUP_CAM_Y = 1.9f, CUP_CAM_Z = -2.88f, CUP_CAM_PITCH = -45.0f;  // 45도쯤 숙인다: 화면 위쪽에 상판 너머 바닥이 조금 들어온다
// 세로는 좌우가 좁아 컵이 크게 잡히므로 더 물러나고, 컵 전체가 위쪽 버튼과 패널 사이에 들어오게 각도를 덜 숙인다
const float PORT_CUP_CAM_Y = 2.09f, PORT_CUP_CAM_Z = -3.36f, PORT_CUP_CAM_PITCH = -45.0f;
float focus = 0;  // 컵에 집중한 정도 (0 ~ 1): 화면 가장자리를 어둡게 하는 데 쓴다
bool closeUp() { return state == PLAY && work.on && work.stage == ST_BUILD && flyT < 0; }
float camGoalX() { return closeUp() ? CUP_CAM_X : (portrait ? PORT_CAM_X : CAM_X); }
float camGoalY() { return closeUp() ? (portrait ? PORT_CUP_CAM_Y : CUP_CAM_Y) : (portrait ? PORT_CAM_Y : CAM_Y); }
float camGoalZ() { return closeUp() ? (portrait ? PORT_CUP_CAM_Z : CUP_CAM_Z) : (portrait ? PORT_CAM_Z : CAM_Z); }
float camGoalPitch() { return closeUp() ? (portrait ? PORT_CUP_CAM_PITCH : CUP_CAM_PITCH) : (portrait ? PORT_CAM_PITCH : CAM_PITCH); }
float panelTop = 700;   // 아래 패널의 윗변 (알림을 그 위에 띄운다)
int menuPage = 0;
bool clicked = false;
// 문제가 바뀐 직후에는 보기를 누를 수 없다: 앞 화면이 사라지는 순간에 누른 것이 새 문제의 답이 되지 않게 한다
const float ANSWER_HOLD = 0.35f;
float answerHold = 0;
// 누르고 뗀 자리는 포인터가 다시 움직일 때까지 '올려 둔 것'으로 치지 않는다 (그 자리에 온 새 보기가 칠해지지 않게)
bool pointerStale = false;
float staleX = 0, staleY = 0;

const char* KEYS[] = {"Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0",
                      "KeyO",   "KeyX",   "Space",  "Enter", "ArrowLeft", "ArrowRight"};
const int NKEY = int(sizeof(KEYS) / sizeof(KEYS[0]));
enum { K_O = 10, K_X = 11, K_SPACE = 12, K_ENTER = 13, K_LEFT = 14, K_RIGHT = 15 };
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
void shuffle(int* a, int n) {
  for (int i = n - 1; i > 0; i--) {
    const int j = rndInt(i + 1), t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
}
float clampf(float v, float lo, float hi) { return v < lo ? lo : (v > hi ? hi : v); }
float wrapDeg(float a) {
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
}

std::string won(int v) {
  char b[32];
  snprintf(b, sizeof(b), "%d", v);
  std::string s = b;
  for (int i = int(s.size()) - 3; i > 0; i -= 3) s.insert(size_t(i), ",");
  return "₩" + s;
}

int stepCount(const Drink& d) {
  int n = 0;
  while (n < 10 && d.steps[n]) n++;
  return n;
}
int qtyCount(const Drink& d) {
  int n = 0;
  while (n < 3 && d.qty[n].label) n++;
  return n;
}
int noteCount(const Drink& d) {
  int n = 0;
  while (n < 3 && d.notes[n].truth) n++;
  return n;
}
const char* sizeName(const Drink& d, int size) { return SIZE_NAME[d.sizeSet][size]; }
/// 수량을 사이즈 순서대로 이어 적은 것: "1/2/3/4".
std::string series(const Drink& d, const Qty& q) {
  std::string s;
  char b[16];
  for (int k = 0; k < SIZE_COUNT[d.sizeSet]; k++) {
    snprintf(b, sizeof(b), "%s%d", k ? "/" : "", q.v[k]);
    s += b;
  }
  return s;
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
void outline(float x, float y, float w, float h, float r, const char* color, float width) {
  ui::strokeColor(color);
  ui::lineWidth(width);
  ui::beginPath();
  ui::roundRect(x, y, w, h, r);
  ui::stroke();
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
/// text와 같지만, 너비가 maxW를 넘으면 들어갈 때까지 글자를 줄인다 (글꼴이 달라 넓게 나오는 기기에서도 넘치지 않는다).
void fitText(const char* s, float x, float y, float maxW, int weight, int size, const char* color, ui::Align align = ui::Align::Left) {
  ui::font(font(weight, size));
  const float w = ui::textWidth(s);
  if (w > maxW && w > 0) {
    size = int(float(size) * maxW / w);
    if (size < 8) size = 8;
  }
  text(s, x, y, weight, size, color, align);
}
bool inside(float x, float y, float w, float h) { return mx >= x && mx <= x + w && my >= y && my <= y + h; }

/// 글을 너비에 맞게 줄로 나눈다 (띄어쓰기에서만 끊고, "\n"은 줄을 바꾼다). 글꼴은 미리 정해 둔다.
int wrap(const std::string& s, float maxW, std::string* out, int maxLines) {
  int n = 0;
  std::string line;
  size_t i = 0;
  while (i <= s.size()) {
    size_t j = s.find_first_of(" \n", i);
    if (j == std::string::npos) j = s.size();
    const std::string word = s.substr(i, j - i);
    const std::string joined = line.empty() ? word : line + " " + word;
    if (!line.empty() && ui::textWidth(joined.c_str()) > maxW) {
      if (n < maxLines) out[n++] = line;
      line = word;
    } else {
      line = joined;
    }
    if (j < s.size() && s[j] == '\n') {
      if (n < maxLines) out[n++] = line;
      line.clear();
    }
    i = j + 1;
  }
  if (!line.empty() && n < maxLines) out[n++] = line;
  return n;
}
/// 여러 줄 글. y는 첫 줄의 가운데 높이다. 그린 줄 수를 돌려준다.
int paragraph(const std::string& s, float x, float y, float maxW, float lineH, int weight, int size, const char* color,
              ui::Align align = ui::Align::Left, int maxLines = 4) {
  std::string lines[6];
  if (maxLines > 6) maxLines = 6;
  ui::font(font(weight, size));
  const int n = wrap(s, maxW, lines, maxLines);
  for (int i = 0; i < n; i++) text(lines[i].c_str(), x, y + lineH * float(i), weight, size, color, align);
  return n;
}

bool button(float x, float y, float w, float h, const char* label, const char* color, int size = 32) {
  const bool hover = inside(x, y, w, h);
  const float oy = hover ? -3.0f : 0.0f;
  ui::shadow("rgba(0,0,0,.35)", 14);
  rrect(x, y + oy, w, h, h / 2, color);
  ui::noShadow();
  text(label, x + w / 2, y + h / 2 + oy, 700, size, "#ffffff", ui::Align::Center);
  return hover && clicked;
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
  popups[slot].t = 1.4f;
  popups[slot].color = color;
}
void say(const char* s) {
  snprintf(toast, sizeof(toast), "%s", s);
  toastT = 1.6f;
}

/// 월드의 점이 화면(디자인 px)의 어디에 보이는가. 카메라는 +Z 쪽을 본다.
bool project(Vec3 p, float& sx, float& sy) {
  const float pitch = camPitch * PI / 180.0f, sp = sinf(pitch), cp = cosf(pitch);
  const float qx = p.x - camX, qy = p.y - camY, qz = p.z - camZ;
  const float depth = qy * sp + qz * cp;
  if (depth < 0.2f) return false;
  const float right = -qx, up = qy * cp - qz * sp;
  const float t = tanf(CAM_FOV * PI / 360.0f);
  const float vh = height();
  sx = (width() / 2 + right / (depth * t) * vh / 2) / S;
  sy = (vh / 2 - up / (depth * t) * vh / 2) / S;
  return true;
}
void popupAt(const char* s, Vec3 p, const char* color, float lift = 0) {
  float sx = W / 2, sy = H / 2;
  project(p, sx, sy);
  popup(s, sx, sy - lift, color);
}

// ---------------------------------------------------------------- 주문과 손님

/// 아직 맞히지 못한 메뉴의 수 (실수 없이 완성하면 맞힌 것이다).
int drinksLeft() {
  int n = 0;
  for (int i = 0; i < NDRINK && i < MAXDRINK; i++) n += !cleared[i];
  return n;
}

/// 다음 주문. 묶음을 가리지 않고 전체에서 뽑는다. 맞힌 메뉴와 지금 기다리는 손님의 메뉴는 빼고, 남은 것 가운데
/// 가장 덜 나온 메뉴에서 무작위로 고르므로 골고루 나온다. 전부 맞히면 처음부터 다시 돈다.
int pickDrink() {
  const int total = NDRINK < MAXDRINK ? NDRINK : MAXDRINK;
  if (drinksLeft() == 0)
    for (int i = 0; i < total; i++) {
      cleared[i] = false;
      shown[i] = 0;
    }
  int pool[MAXDRINK], n = 0, least = 0;
  for (int pass = 0; pass < 2 && n == 0; pass++) {
    for (int i = 0; i < total; i++) {
      if (cleared[i]) continue;
      bool ordered = false;  // 남은 메뉴가 기다리는 손님의 것뿐이면 (둘째 바퀴) 겹쳐도 낸다
      for (int k = 0; k < NCUST; k++) ordered = ordered || (pass == 0 && cust[k].active && cust[k].st != 2 && cust[k].d == &DRINKS[i]);
      if (ordered) continue;
      if (n && shown[i] > least) continue;
      if (n && shown[i] < least) n = 0;
      least = shown[i];
      pool[n++] = i;
    }
  }
  const int pick = pool[rndInt(n)];
  shown[pick]++;
  return pick;
}

void spawnCustomer() {
  // 카운터 앞에 한 명, 그 뒤에 줄 선 한 명까지만 받는다
  int id = -1, here = 0;
  for (int i = 0; i < NCUST; i++) here += cust[i].active && cust[i].st != 2;
  if (here >= 2) return;
  // 모델 종류(우사기·쿠리만쥬·노란 패딩 친구·치이카와·랏코·트리 우사기)를 먼저 같은 확률로 뽑고, 그 종류에서 쉬고 있는 손님을 고른다.
  // 종류마다 두 명씩 있고 매장에는 많아야 세 명쯤 있으므로 여섯 종류가 같은 비율로 나온다. 쉬는 손님이 없는 종류는 이번에는 빠진다
  int kinds[NKIND], nk = 0;
  for (int k = 0; k < NKIND; k++) {
    if (k == KIND_USAGI) continue;
    bool free = false;
    for (int i = 0; i < NCUST; i++) free = free || (CUST_KIND[i] == k && !cust[i].active);
    if (free) kinds[nk++] = k;
  }
  if (nk == 0) return;
  const int kind = ghostWait || (!ghostDone && arrivals >= GHOST_BY) ? KIND_GHOST : kinds[rndInt(nk)];
  const bool show = kind == KIND_GHOST && !ghostDone;
  if (show) {
    // 유령 우사기는 매장에 아무도 없을 때만 나타난다. 누가 있으면 다 나갈 때까지 기다렸다가 온다 (runShop)
    int busy = 0;
    for (int i = 0; i < NCUST; i++) busy += cust[i].active;
    ghostWait = busy > 0;
    if (ghostWait) return;
    ghostDone = true;
    shockT = SHOCK_TIME;  // 불이 깜빡이기 시작하면 바리스타가 깜짝 놀라 펄쩍 뛴다
    jumpT = JUMP_TIME;
  }
  for (int i = 0, idle = 0; i < NCUST; i++)
    if (CUST_KIND[i] == kind && !cust[i].active && rndInt(++idle) == 0) id = i;
  if (id < 0) return;
  const bool queued = slotOwner[0] >= 0;

  Cust& c = cust[id];
  c.active = true;
  c.st = 0;
  c.leg = 0;
  c.queued = queued;
  c.slot = queued ? -1 : 0;  // 주문은 가운데 자리에서만 받는다
  c.order = ++arrivals;
  c.d = &DRINKS[pickDrink()];
  c.size = rndInt(SIZE_COUNT[c.d->sizeSet]);
  const int items = 1 + stepCount(*c.d) + qtyCount(*c.d) + noteCount(*c.d);
  float hurry = 1.0f - elapsed / 900.0f;
  if (hurry < 0.75f) hurry = 0.75f;
  c.maxPatience = c.patience = (80.0f + 8.0f * float(items)) * hurry;
  c.x = DOOR_X + (rnd() - 0.5f) * 0.6f;
  c.z = DOOR_Z;
  c.yaw = 180;
  c.phase = rnd() * 6.0f;
  c.happy = false;
  c.anim = -1;
  c.cup.setVisible(false);
  c.show = show;
  c.ghostT = 0;  // 첫 등장이면 불이 꺼진 뒤 문 앞에 나타나 카운터까지 날아온다
  if (show && portrait) {
    c.x = SLOT_X[0];
    c.z = GHOST_FRONT_Z;
    c.leg = 1;  // 통로를 거치지 않고 곧장 온다
  }
  if (!queued) slotOwner[0] = id;
}

void leave(Cust& c, bool happy) {
  if (c.slot >= 0) slotOwner[c.slot] = -1;
  c.slot = -1;
  c.st = 2;
  c.leg = 0;
  c.happy = happy;
  c.ghostT = 0;
  c.cup.setVisible(false);  // 손님은 컵을 들고 나가지 않는다
}

/// 손님을 (tx, tz) 쪽으로 걷게 한다. 다 왔으면 true.
bool walk(Cust& c, float tx, float tz, float dt) {
  const float dx = tx - c.x, dz = tz - c.z, d = sqrtf(dx * dx + dz * dz);
  const float step = CUST_SPEED * dt;
  if (d <= step) {
    c.x = tx;
    c.z = tz;
    return true;
  }
  c.x += dx / d * step;
  c.z += dz / d * step;
  c.yaw += wrapDeg(atan2f(dx, dz) * 180 / PI - c.yaw) * clampf(dt * 10, 0, 1);
  return false;
}

// ---------------------------------------------------------------- 음료 만들기

// 재료 이름을 보고 분류한다. 위에서부터 먼저 맞는 것이 이긴다 ("우유 폼"은 우유가 아니라 폼).
bool has(const std::string& s, const char* k) { return s.find(k) != std::string::npos; }
int groupOf(const std::string& b) {
  // "일반우유 스팀", "블랙 베이스 붓고 스팀"처럼 스팀으로 끝나는 단계는 재료가 아니라 동작이다
  const std::string steam = "스팀";
  if (b.size() >= steam.size() && b.compare(b.size() - steam.size(), steam.size(), steam) == 0) return ING_ACT;
  if (has(b, "샷") || has(b, "콜드브루") || has(b, "프라푸치노 로스트") || has(b, "오늘의 커피") || has(b, "아이스 커피")) return ING_SHOT;
  if (has(b, "스팀한") || has(b, "쉐이킹") || has(b, "블렌딩") || has(b, "블렌더") || has(b, "붓기") || has(b, "탄산주입") || has(b, "침출") || has(b, "머들러"))
    return ING_ACT;
  if (has(b, "폼") || has(b, "휘핑") || (has(b, "크림") && !has(b, "베이스"))) return ING_TOP;
  if (has(b, "토핑") || has(b, "칩") || has(b, "건라임") || has(b, "바나나") || has(b, "슬라이스") || has(b, "사인판")) return ING_TOP;
  if (has(b, "시럽") || has(b, "솔티드 카라멜")) return ING_SYRUP;
  if (has(b, "소스") || has(b, "드리즐") || has(b, "연유")) return ING_SAUCE;
  if (has(b, "파우더")) return ING_POWDER;
  if (has(b, "우유") || has(b, "하프앤하프") || has(b, "스팀 밀크") || has(b, "오트 앤 유") || has(b, "두유")) return ING_MILK;
  if (has(b, "베이스") || has(b, "티") || has(b, "레모네이드") || has(b, "믹스")) return ING_BASE;
  if (has(b, "얼음") || has(b, "물") || has(b, "정수") || has(b, "온수")) return ING_WATER;
  return ING_ACT;
}

// 기준선: 제조순서의 글 앞(또는 뒤)에 붙은 말을 떼어 내고, 같은 묶음의 선들 가운데에서 고르게 한다
const char* LINE_FAMILY[12][6] = {
    {"하단선", "중간선 아래", "중간선", "상단선 아래", "상단선"},
    {"1번선", "2번선", "3번선", "4번선"},
    {"G 사이즈 1번선", "G 사이즈 2번선", "G 사이즈 3번선", "G 사이즈 4번선"},
    {"테두리 아래 6mm", "테두리 아래 12mm", "테두리 아래 18mm"},
    {"6mm", "12mm", "18mm"},
    {"한 단계 아래 계량선", "사이즈별 정확한 선", "한 단계 위 계량선"},
    {"1/3", "1/2", "3/4"},
    {"T 사이즈 하단선", "T 사이즈 중간선", "T 사이즈 상단선"},
    {"C선", "1번선", "2번선", "3번선", "4번선"},
    {"T 사이즈 1번", "T 사이즈 2번", "G 사이즈 1번", "G 사이즈 2번"},
    {"매장용 머그컵 절반", "매장용 머그컵 가득", "핫 디스펜서 사이즈별"},
    {"50ml", "60ml", "70ml", "100ml"},
};
const int FIRST_AMOUNT_FAMILY = 9;  // 여기서부터는 선이 아니라 양이다. 6(1/3 …)도 양이다
struct LineRule {
  const char* text;
  int family, value;
};
const LineRule LINE_PREFIX[] = {
    {"50:50 피처 하단선까지 ", 0, 0}, {"50:50 피처 하단선 ", 0, 0}, {"컵 상단선 ", 0, 4},
    {"하단선까지 ", 0, 0}, {"하단선 ", 0, 0}, {"중간선까지 ", 0, 2}, {"중간선 아래 ", 0, 1}, {"중간선 ", 0, 2}, {"중단선 ", 0, 2},
    {"상단선까지 ", 0, 4}, {"상단선 아래 ", 0, 3}, {"상단선 ", 0, 4},
    {"1번 선까지 ", 1, 0}, {"1번선 ", 1, 0}, {"2번 선까지 ", 1, 1}, {"2번선 ", 1, 1}, {"4번 선까지 ", 1, 3}, {"4번선 ", 1, 3},
    {"G 사이즈 1번선 ", 2, 0}, {"G 사이즈 2번선 ", 2, 1}, {"G 사이즈 4번선 ", 2, 3},
    {"테두리 아래 6mm까지 ", 3, 0}, {"테두리 아래 12mm까지 ", 3, 1}, {"테두리 아래 18mm까지 ", 3, 2}, {"테두리 아래 18mm ", 3, 2}, {"컵 테두리 12mm ", 3, 1},
    {"6mm까지 ", 4, 0}, {"6mm ", 4, 0}, {"12mm ", 4, 1},
    {"사이즈별 아랫선 ", 5, 0}, {"사이즈별 정확한 선까지 ", 5, 1}, {"사이즈별 정확한 선 ", 5, 1},
};
const LineRule LINE_SUFFIX[] = {{" 상단선", 0, 4}, {" 1/2", 6, 1}, {" 3/4", 6, 2}};
/// 앞뒤에서 떼어 낼 수 없는 글은 통째로 적어 둔다: 글 → 재료 이름과 기준.
struct WholeRule {
  const char* text;
  const char* base;
  int family, value;
};
const WholeRule LINE_WHOLE[] = {
    {"T 하단선까지 일반 우유", "일반 우유", 7, 0},
    {"C선 딸기 리프레셔 베이스", "딸기 리프레셔 베이스", 8, 0},
    {"T 사이즈 얼음 2번", "얼음", 9, 1},
    {"라이스 라떼 베이스를 한 단계 아래 계량선까지", "라이스 라떼 베이스", 5, 0},
    {"골든 오렌지 베이스를 한 단계 아래 계량선까지", "골든 오렌지 베이스", 5, 0},
    {"레드 시트러스 티 베이스를 한 단계 위 계량선까지 붓고 스팀", "레드 시트러스 티 베이스 붓고 스팀", 5, 2},
    {"한 단계 윗 사이즈 선까지 뱅쇼 베이스 X-HOT 스팀", "뱅쇼 베이스 X-HOT 스팀", 5, 2},
    {"블랙 베이스를 사이즈별 선까지 붓고 스팀", "블랙 베이스 붓고 스팀", 5, 1},
    {"일반 우유를 사이즈별 선까지 붓고 스팀", "일반 우유 붓고 스팀", 5, 1},
    {"사이즈별 선까지 일반우유 스팀", "일반우유 스팀", 5, 1},
    {"사이즈별 선까지 X-HOT 스팀", "X-HOT 스팀", 5, 1},
    {"매장용 머그컵 절반 온수", "온수", 10, 0},
    {"핫 디스펜서 사이즈별 온수", "온수", 10, 2},
    {"하프앤하프(70ml)", "하프앤하프", 11, 2},
    {"컵에 딸기 베이스 60ml", "컵에 딸기 베이스", 11, 1},
};
/// 펌프 1회 용량 (RECIPES.md 1장). 제조순서의 "클래식 시럽(7.5ml)"처럼 괄호 안이 이 가운데 하나면 용량을 묻는다.
const char* PUMP_ML[] = {"3.75ml", "7.5ml", "10.2ml", "13.5ml", "20ml"};
const int NPUMP_ML = int(sizeof(PUMP_ML) / sizeof(PUMP_ML[0]));

std::string nospace(const std::string& s) {
  std::string r;
  for (char c : s)
    if (c != ' ') r += c;
  return r;
}

/// 수량 문제의 보기: 정답("1/2/3/4")과, 같은 사이즈 구성을 쓰는 다른 음료의 수량에서 고른 오답. 보기의 수를 돌려준다.
int qtyOptions(const Drink& d, const Qty& q, std::string* out, int& answer) {
  std::string picks[4];
  picks[0] = series(d, q);
  int n = 1;
  std::string pool[32];
  int np = 0;
  for (int i = 0; i < NDRINK; i++) {
    const Drink& o = DRINKS[i];
    if (o.sizeSet != d.sizeSet) continue;
    for (int k = 0; k < qtyCount(o); k++) {
      const std::string s = series(o, o.qty[k]);
      bool dup = s == picks[0];
      for (int j = 0; j < np; j++) dup = dup || pool[j] == s;
      if (!dup && np < 32) pool[np++] = s;
    }
  }
  int order[32], perm[4] = {0, 1, 2, 3};
  for (int i = 0; i < np; i++) order[i] = i;
  shuffle(order, np);
  for (int i = 0; i < np && n < 4; i++) picks[n++] = pool[order[i]];
  shuffle(perm, n);
  for (int i = 0; i < n; i++) {
    out[i] = picks[perm[i]];
    if (perm[i] == 0) answer = i;
  }
  return n;
}

// ---------------------------------------------------------------- 컵에 담기는 모습
// 제조순서에서 재료를 맞힐 때마다 투명 컵에 그 재료가 담긴다. 액체는 위에서 흘러내려 컵 안의 음료와 한 색으로 섞이고,
// 폼은 그 위에 층으로, 얼음 · 휘핑 · 토핑은 위에서 떨어져 얹힌다.
// 스크립트는 색을 바꾸지 못하므로 장면의 MakeCup 아래에 부품을 미리 넣어 두고 꺼내 쓴다: 섞인 색의 음료(Mix번호, fill_palette.h),
// 재료 색의 줄기(Fill색_0), 폼(Fill10_번호), 얼음 · 휘핑 · 토핑 알갱이.
// 투명 컵(MakeGlass)은 음료보다 조금 가늘다: 투명한 것이 안의 것을 가리는 엔진에서도 음료의 색이 그대로 보인다.
enum { LIQ_WATER, LIQ_MILK, LIQ_COFFEE, LIQ_TEA, LIQ_CHOCO, LIQ_CARAMEL, LIQ_GREEN, LIQ_PINK, LIQ_YELLOW, LIQ_PURPLE, LIQ_FOAM, NLIQ };
enum { DOT_CHOCO, DOT_CARAMEL, DOT_PINK, DOT_GREEN, NDOTC };
enum { FORM_LIQUID, FORM_ICE, FORM_WHIP, FORM_DOTS, FORM_ACT, FORM_GONE, FORM_BANANA, FORM_GRAIN, FORM_SLICE, FORM_DRIZZLE };
// 드리즐(FORM_DRIZZLE): 소스가 가는 줄로, 음료 위를 좌우로 오가며 지그재그로 뿌려진다. 줄은 짧은 토막을 이어서 만든다
enum { DZ_CHOCO, DZ_CARAMEL, NDZ };
const int NDRIZ = 44;
const float DRIZ_TIME = 0.9f, DRIZ_ROWS = 5.0f, DRIZ_R = 0.07f;  // 다 뿌리는 데 걸리는 시간, 좌우로 오가는 횟수, 뿌려지는 원의 반지름
// 알갱이(FORM_GRAIN): 파우더는 고운 가루, 칩은 그보다 조금 굵은 조각. 색마다 한 벌씩 놓아 두고 뿌려지듯 떨어뜨린다
enum { GR_CHOCO, GR_CARAMEL, GR_GREEN, GR_WHITE, GR_PINK, GR_ALOE, NGC };  // GR_ALOE: 투명하고 네모난 알로에 알갱이
enum { SL_BERRY, SL_BANANA, SL_LIME, NSL };  // 슬라이스(FORM_SLICE): 딸기, 바나나, 건 라임
const int NGRAIN = 24, NSLICE = 5;
const float GRAIN_FINE = 0.006f, GRAIN_CHIP = 0.013f;       // 가루와 칩 알갱이의 크기
const float GRAIN_ALOE = 0.015f;                            // 알로에 알갱이의 크기
const float GRAIN_SPREAD = 0.6f, GRAIN_FALL = 0.35f;        // 뿌리는 데 걸리는 시간, 알갱이 하나가 떨어지는 시간
const float GRAIN_REST = 0.4f, GRAIN_MELT = 0.5f;           // 가루가 음료에 녹기 전에 머무는 시간, 녹아 사라지는 시간  // FORM_GONE: 갈려서 음료에 섞였다 (양만 남는다)
const int NFOAM = 3, NICE = 6, NDOT = 4, MAXFILL = 18;
const float FILL_BOTTOM = 0.008f, FILL_HEIGHT = 0.2f, FILL_WIDTH = 0.16f;  // 컵 안에서 음료가 차는 자리 (MakeCup 기준, m)
const float FILL_TIME = 0.55f, DROP_TIME = 0.4f, DROP_FROM = 0.3f;         // 차오르며 섞이는 시간, 떨어지는 시간과 높이
const float CUP_SCALE = 1.3f, CUP_BUILD_SCALE = 1.3f;                      // 컵의 크기: 평소와, 재료를 담는 동안 (그때는 카메라가 다가간다)
const float BLEND_TIME = 1.3f, BLEND_TURNS = 5.0f, ICE_SIZE = 0.045f;  // 블렌딩: 얼음과 알갱이가 가운데로 돌며 갈려 사라지는 시간과 바퀴 수
Entity glassE, cupBodyE, mixE[NMIX], streamE[NLIQ], foamE[NFOAM], iceE[NICE], whipE, dotE[NDOTC][NDOT];
struct Fill {
  int form, color, slot;
  float h, age;  // 두께, 담기 시작한 뒤로 흐른 시간
  float blend;   // 갈리기 시작한 뒤로 흐른 시간 (-1이면 갈리는 중이 아니다)
};
Fill fills[MAXFILL];
int nfill = 0, foamUsed = 0;
bool iceUsed = false, whipUsed = false, dotUsed[NDOTC] = {};
float fillUnit = 0.02f, cupScale = CUP_SCALE;

// 제조순서의 동작마다 정해 둔 움직임
//   스팀      : 음료가 담기면서 김이 피어오르고 컵이 잘게 떤다
//   쉐이킹    : 컵을 들어 올려 위아래로 세게 흔든다 (얼음도 안에서 튄다)
//   블렌딩    : 얼음과 토핑이 가운데로 돌며 갈려 사라진다 (컵은 잘게 떤다)
//   젓기      : 머들러가 들어와 컵 안을 빙빙 돌고, 얼음이 따라 돈다
//   옮겨 붓기 : 컵을 기울여 비웠다가 섞인 음료가 다시 줄기로 차오른다
//   침출      : 티백이 줄에 매달려 음료에 세 번 잠겼다 올라온다
//   탄산주입  : 수면에서 기포가 계속 튀어 오르고 컵이 잘게 떤다
enum { ACT_NONE, ACT_STEAM, ACT_SHAKE, ACT_BLEND, ACT_STIR, ACT_POUR, ACT_STEEP, ACT_FIZZ, ACT_ETC };
const float ACT_TIME[] = {0, 1.4f, 1.2f, BLEND_TIME, 1.6f, 1.1f, 1.8f, 1.6f, 0.6f};
const int NPUFF = 5;
int actKind = ACT_NONE;
float actT = 0, swirl = 0;  // 지금 동작과 흐른 시간, 얼음이 저어져 돌아간 각도
float steamWait = 0;        // 스팀은 다 부은 뒤에 한다: 붓기가 끝나기를 기다리는 남은 시간 (0이면 기다리지 않는다)
Entity puffE[NPUFF], stickE, bagE;  // 김 · 기포, 머들러(스팀 노즐로도 쓴다), 티백
Entity bananaE, stringE, tagE;      // 통바나나, 티백의 줄과 컵 밖에 걸린 꼬리표
Entity grainE[NGC][NGRAIN], sliceE[NSL][NSLICE], drizE[NDZ][NDRIZ];
bool grainUsed[NGC] = {}, sliceUsed[NSL] = {}, drizUsed[NDZ] = {};
/// 드리즐 줄 위의 한 점 (u: 0 처음 ~ 1 끝). 앞에서 뒤로 가며 좌우로 오가고, 원 밖으로 나가지 않게 가장자리에서 폭이 줄어든다.
void drizAt(float u, float& x, float& z) {
  z = DRIZ_R * 0.86f * (2 * u - 1);
  const float half = sqrtf(DRIZ_R * DRIZ_R - z * z) * 0.92f, w = sinf(u * DRIZ_ROWS * PI);
  x = half * clampf(1.5f * w, -1, 1);  // 사인을 눌러, 가로줄은 길게 곧고 양 끝에서 짧게 돌아선다
}
/// 0 ~ 1의 고른 값: 알갱이마다 다른 자리와 때를 주는 데 쓴다.
float scatter(int j, float seed) {
  const float v = sinf(float(j) * 12.9898f + seed * 78.233f) * 43758.547f;
  return v - floorf(v);
}
int grainOfLiquid(int liquid);
bool bananaUsed = false, teabag = false, hot = false;  // 바나나가 담겼다, 티백이 담겼다, 뜨거운 음료라 김이 오른다
float teabagAge = 0;
float brew = 0;  // 티백이 우러난 정도 (0 ~ 1): 티백은 액체를 더하지 않고, 담겨 있는 물을 차 색으로 물들인다

int actOf(const std::string& b) {
  if ((has(b, "블렌딩") || has(b, "버튼")) && !has(b, "붓기")) return ACT_BLEND;
  if (has(b, "붓기") || has(b, "스팀한")) return ACT_POUR;
  if (has(b, "쉐이킹")) return ACT_SHAKE;
  if (has(b, "머들러") || has(b, "섞")) return ACT_STIR;
  if (has(b, "침출")) return ACT_STEEP;
  if (has(b, "탄산")) return ACT_FIZZ;
  return ACT_ETC;
}
float actPhase() { return actKind ? clampf(actT / ACT_TIME[actKind], 0, 1) : 0; }

/// 재료 이름으로 담기는 모양과 색, 차지하는 양을 정한다.
void fillKind(const std::string& b, int& form, int& color, float& weight) {
  const int g = groupOf(b);
  int tint = -1;
  if (has(b, "딸기") || has(b, "자몽") || has(b, "복숭아") || has(b, "피치") || has(b, "리프레셔")) tint = LIQ_PINK;
  else if (has(b, "말차") || has(b, "라임") || has(b, "민트") || has(b, "알로에")) tint = LIQ_GREEN;
  else if (has(b, "망고") || has(b, "유자") || has(b, "레모네이드") || has(b, "오렌지") || has(b, "살구") || has(b, "캐모마일") || has(b, "바나나")) tint = LIQ_YELLOW;
  else if (has(b, "블루베리") || has(b, "뱅쇼") || has(b, "레드")) tint = LIQ_PURPLE;
  else if (has(b, "화이트") || has(b, "연유") || has(b, "돌체") || has(b, "요거트") || has(b, "라이스")) tint = LIQ_MILK;
  else if (has(b, "초콜릿") || has(b, "모카") || has(b, "칩") || has(b, "흑임자")) tint = LIQ_CHOCO;
  else if (has(b, "카라멜") || has(b, "토피") || has(b, "브륄레") || has(b, "버터") || has(b, "글레이즈드") || has(b, "허니")) tint = LIQ_CARAMEL;
  const int dots = tint == LIQ_CHOCO ? DOT_CHOCO : (tint == LIQ_PINK ? DOT_PINK : (tint == LIQ_GREEN ? DOT_GREEN : DOT_CARAMEL));
  form = FORM_LIQUID;
  color = LIQ_TEA;
  weight = 3;
  switch (g) {
    case ING_ACT:
      // 피처에 붓고 스팀하는 단계("… 일반우유 스팀")는 그 음료가 담기는 것으로 보여 준다. 나머지 동작은 컵만 흔들린다
      if (has(b, "스팀") && !has(b, "스팀한") && has(b, "토핑")) {
        // "건 라임 토핑 1개 넣고 스팀": 토핑만 담기고 스팀한다
        form = FORM_SLICE;
        color = SL_LIME;
        weight = 0;
      } else if (has(b, "스팀") && !has(b, "스팀한")) color = tint >= 0 ? tint : (has(b, "우유") ? LIQ_MILK : LIQ_TEA);
      else {
        form = FORM_ACT;
        weight = 0;
      }
      break;
    case ING_WATER:
      if (has(b, "얼음")) {
        form = FORM_ICE;
        weight = 1.5f;
      } else color = LIQ_WATER;
      break;
    case ING_MILK:
      color = LIQ_MILK;
      break;
    case ING_SHOT:
      color = has(b, "말차") ? LIQ_GREEN : (has(b, "호지차") ? LIQ_TEA : LIQ_COFFEE);
      weight = has(b, "샷") ? 1.0f : 3.0f;
      break;
    case ING_SYRUP:
      // 클래식 시럽은 색이 없는 맑은 시럽이다
      color = has(b, "클래식") ? LIQ_WATER : (tint >= 0 ? tint : LIQ_CARAMEL);
      weight = 0.5f;
      break;
    case ING_SAUCE:
      if (has(b, "드리즐")) {
        form = FORM_DRIZZLE;
        color = dots == DOT_CHOCO ? DZ_CHOCO : DZ_CARAMEL;
        weight = 0;
      } else {
        color = tint >= 0 ? tint : LIQ_CARAMEL;
        weight = 0.5f;
      }
      break;
    case ING_POWDER:
      color = tint >= 0 ? tint : LIQ_MILK;
      weight = 0.5f;
      break;
    case ING_BASE:
      color = tint >= 0 ? tint : (has(b, "커피") ? LIQ_COFFEE : (has(b, "크림") ? LIQ_MILK : LIQ_TEA));
      if (has(b, "티백")) {
        // 티백은 티백만 담긴다 (액체는 들어가지 않는다)
        form = FORM_ACT;
        weight = 0;
      }
      break;
    default:  // 폼 · 토핑
      if (has(b, "바나나")) {
        // "바나나 1개"는 통째로 꽂히고, 그 밖의 바나나는 슬라이스로 얹힌다
        form = has(b, "1개") || has(b, "통") ? FORM_BANANA : FORM_SLICE;
        color = SL_BANANA;
        weight = 0;
      } else if (has(b, "라임") && has(b, "건")) {
        form = FORM_SLICE;
        color = SL_LIME;
        weight = 0;
      } else if (has(b, "슬라이스")) {
        form = FORM_SLICE;
        color = has(b, "바나나") ? SL_BANANA : SL_BERRY;
        weight = 0;
      } else if (has(b, "칩")) {
        form = FORM_GRAIN;
        color = tint >= 0 ? grainOfLiquid(tint) : GR_CHOCO;
        weight = 0;
      } else if (has(b, "휘핑")) {
        form = FORM_WHIP;
        weight = 0;
      } else if (has(b, "폼") || has(b, "크림")) {
        color = LIQ_FOAM;
        weight = 1;
      } else if (has(b, "사인판")) {
        // 장식판 하나: 알갱이가 아니다
        form = FORM_DOTS;
        color = dots;
        weight = 0;
      } else {
        // 그 밖의 토핑은 알갱이로 뿌려진다: 알로에는 투명한 네모 알갱이, 과일 토핑은 굵은 조각, 나머지는 고운 가루
        form = FORM_GRAIN;
        color = has(b, "알로에") ? GR_ALOE : (has(b, "과일") ? GR_PINK : (tint >= 0 ? grainOfLiquid(tint) : GR_CARAMEL));
        weight = 0;
      }
  }
}

/// 새 음료를 만들기 시작한다: 컵을 비우고, 다 담았을 때 컵이 알맞게 차도록 한 단위의 두께를 정한다.
void fillReset() {
  nfill = foamUsed = 0;
  actKind = ACT_NONE;
  actT = swirl = teabagAge = steamWait = brew = 0;
  bananaUsed = teabag = hot = false;
  for (int c = 0; c < NGC; c++) grainUsed[c] = false;
  for (int c = 0; c < NSL; c++) sliceUsed[c] = false;
  for (int c = 0; c < NDZ; c++) drizUsed[c] = false;
  iceUsed = whipUsed = false;
  for (int c = 0; c < NDOTC; c++) dotUsed[c] = false;
  float total = 0;
  for (int k = 0; k < stepCount(*work.d); k++) {
    int form, color;
    float weight;
    fillKind(work.step[k].base, form, color, weight);
    total += weight;
  }
  fillUnit = FILL_HEIGHT / (total < 3 ? 3 : total);
}

int grainOfLiquid(int liquid) {
  switch (liquid) {
    case LIQ_CHOCO:
    case LIQ_COFFEE: return GR_CHOCO;
    case LIQ_GREEN: return GR_GREEN;
    case LIQ_PINK: return GR_PINK;
    case LIQ_MILK: return GR_WHITE;
    default: return GR_CARAMEL;
  }
}

/// 재료 하나를 컵에 담기 시작한다.
void fillAdd(const std::string& base) {
  if (nfill >= MAXFILL) return;
  Fill& f = fills[nfill];
  float weight;
  fillKind(base, f.form, f.color, weight);
  f.age = 0;
  f.h = weight * fillUnit;
  f.slot = 0;
  f.blend = -1;
  if (groupOf(base) == ING_ACT) {
    actKind = f.form == FORM_ACT ? actOf(base) : ACT_NONE;  // 동작인데 담기는 것은 "… 붓고 스팀"이다 (아래에서 스팀을 건다)
    actT = 0;
  }
  // 스팀한 것을 담으면 김이 피어오르고, 그 뒤로도 뜨거운 음료에서는 김이 가늘게 오른다
  steamWait = 0;
  // 스팀하는 것은 먼저 붓고, 다 차오른 뒤에 노즐을 꽂아 스팀한다
  if ((f.form == FORM_LIQUID || f.form == FORM_SLICE) && has(base, "스팀") && !has(base, "스팀한")) {
    actKind = ACT_NONE;
    steamWait = (f.form == FORM_LIQUID ? FILL_TIME : DROP_TIME) + 0.15f;
  }
  if (has(base, "스팀") || has(base, "온수")) hot = steamWait <= 0;  // 스팀할 것은 스팀을 시작할 때부터 김이 오른다
  if (f.form == FORM_ICE) hot = false;  // 얼음을 넣으면 식는다
  // 티백은 음료에 담기고 줄과 꼬리표가 컵 밖으로 걸린다. 침출은 그 티백을 담갔다 올리는 것이다
  if (has(base, "티백") || (f.form == FORM_ACT && actKind == ACT_STEEP)) {
    if (!teabag) teabagAge = 0;
    teabag = true;
  }
  if (f.form == FORM_ACT) {
    // 블렌딩은 갈아서 섞는 것이다: 담겨 있던 얼음과, 위에 얹힌 토핑 · 휘핑까지 가운데를 돌며 작아져 사라진다
    if (actKind == ACT_BLEND) {
      for (int i = 0; i < nfill; i++)
        if ((fills[i].form == FORM_ICE || fills[i].form == FORM_DOTS || fills[i].form == FORM_WHIP || fills[i].form == FORM_BANANA || fills[i].form == FORM_GRAIN || fills[i].form == FORM_DRIZZLE ||
             fills[i].form == FORM_SLICE) && fills[i].blend < 0)
          fills[i].blend = 0;
    }
    return;
  }
  if (f.form == FORM_LIQUID && f.color == LIQ_FOAM) {
    if (foamUsed >= NFOAM) return;
    f.slot = foamUsed++;
  } else if (f.form == FORM_ICE) {
    if (iceUsed) return;
    iceUsed = true;
  } else if (f.form == FORM_WHIP) {
    if (whipUsed) return;
    whipUsed = true;
  } else if (f.form == FORM_BANANA) {
    if (bananaUsed) return;
    bananaUsed = true;
  } else if (f.form == FORM_DOTS) {
    if (dotUsed[f.color]) return;
    dotUsed[f.color] = true;
  } else if (f.form == FORM_GRAIN) {
    if (grainUsed[f.color]) return;
    grainUsed[f.color] = true;
    // 1: 곱다, 2: 녹는다, 4: 가라앉는다. 칩과 과일 조각은 굵고, 알로에는 컵 바닥에 깔리고, 그 밖의 토핑은 고운 가루다
    f.slot = f.color == GR_ALOE ? 4 : (has(base, "칩") || has(base, "과일") ? 0 : 1);
  } else if (f.form == FORM_SLICE) {
    if (sliceUsed[f.color]) return;
    sliceUsed[f.color] = true;
    f.slot = has(base, "1개") ? 1 : (f.color == SL_LIME ? 3 : NSLICE);  // 담기는 장수 (건 라임은 커서 석 장까지)
  } else if (f.form == FORM_DRIZZLE) {
    if (drizUsed[f.color]) return;
    drizUsed[f.color] = true;
  }
  nfill++;
  // 파우더는 음료에 섞이는 색과 함께, 고운 가루가 뿌려진다. 음료 위라면 녹아 사라지고, 폼이나 휘핑 위라면 그대로 남는다
  if (groupOf(base) == ING_POWDER && f.form == FORM_LIQUID && nfill < MAXFILL) {
    const int c = grainOfLiquid(f.color);
    if (!grainUsed[c]) {
      grainUsed[c] = true;
      Fill& g = fills[nfill++];
      g.form = FORM_GRAIN;
      g.color = c;
      g.slot = 1 | (foamUsed || whipUsed ? 0 : 2);  // 1: 곱다, 2: 녹는다
      g.h = g.age = 0;
      g.blend = -1;
    }
  }
}

float easeOut(float t) {
  t = clampf(t, 0, 1);
  return 1 - (1 - t) * (1 - t);
}

/// 컵 안의 것들을 지금 모습으로 놓는다 (MakeCup의 자식이라 컵과 함께 움직인다).
void fillUpdate(float dt, bool show) {
  // 음료: 지금까지 부은 액체가 섞인 색 하나. 얼음은 그 안에 잠겨 수면을 올린다
  float level = 0, rgb[3] = {0, 0, 0}, strength = 0, mainW = 0;
  int pouring = -1, mainColor = -1;
  const float ph = actPhase(), env = sinf(PI * ph);
  for (int i = 0; i < nfill && show; i++) {
    Fill& f = fills[i];
    f.age += dt;
    if (f.blend >= 0) {
      f.blend += dt;
      if (f.blend >= BLEND_TIME) {
        // 다 갈렸다. 다음에 올리는 토핑이 다시 보이도록 자리를 비운다
        if (f.form == FORM_ICE) iceUsed = false;
        else if (f.form == FORM_WHIP) whipUsed = false;
        else if (f.form == FORM_BANANA) bananaUsed = false;
        else if (f.form == FORM_GRAIN) grainUsed[f.color] = false;
        else if (f.form == FORM_SLICE) sliceUsed[f.color] = false;
        else if (f.form == FORM_DRIZZLE) drizUsed[f.color] = false;
        else dotUsed[f.color] = false;
        f.form = FORM_GONE;
        f.blend = -1;
      }
    }
    if (f.form == FORM_GRAIN && (f.slot & 2) && f.age > GRAIN_SPREAD + GRAIN_FALL + GRAIN_REST + GRAIN_MELT) {
      grainUsed[f.color] = false;  // 다 녹았다
      f.form = FORM_GONE;
    }
    if (f.form == FORM_GONE) level += f.h;
    if (f.form == FORM_ICE) level += f.h * easeOut(f.age / DROP_TIME);
    if (f.form != FORM_LIQUID || f.color == LIQ_FOAM) continue;
    const float k = clampf(f.age / FILL_TIME, 0, 1), e = k * k * (3 - 2 * k);
    // 티백이 담겨 있으면 물이 차 색으로 우러난다
    const float tea = f.color == LIQ_WATER ? brew : 0;
    const float w = f.h * e * (LIQ_STRENGTH[f.color] + (LIQ_STRENGTH[LIQ_TEA] - LIQ_STRENGTH[f.color]) * tea);
    level += f.h * e;
    for (int c = 0; c < 3; c++) rgb[c] += (float(LIQ_RGB[f.color][c]) + float(LIQ_RGB[LIQ_TEA][c] - LIQ_RGB[f.color][c]) * tea) * w;
    strength += w;
    if (k < 1) pouring = f.color;
    if (w > mainW) {
      mainW = w;
      mainColor = f.color;
    }
  }
  // 옮겨 붓기: 컵이 비었다가, 섞인 음료가 다시 차오른다
  if (show && actKind == ACT_POUR) {
    level *= ph < 0.35f ? 1 - ph / 0.35f : easeOut((ph - 0.35f) / 0.65f);
    if (ph >= 0.35f && ph < 0.95f && pouring < 0) pouring = mainColor;
  }
  if (show && actKind == ACT_STIR) swirl += dt * 9 * env;
  // 탄산 주입: 노즐을 꽂고 있는 동안 음료가 부풀어 올랐다가 가라앉는다
  if (show && actKind == ACT_FIZZ) level *= 1 + 0.16f * env * (1 + 0.08f * sinf(clock_ * 40));
  // 티백은 음료에 잠겨 있는 동안 천천히, 침출하는 동안에는 빨리 우러난다
  if (show && teabag && strength > 0) brew = clampf(brew + dt * (actKind == ACT_STEEP ? 0.7f : 0.3f), 0, 1);
  int mix = -1;
  if (strength > 0) {
    float best = 1e9f;
    for (int m = 0; m < NMIX; m++) {
      float d = 0;
      for (int c = 0; c < 3; c++) d += (rgb[c] / strength - float(MIX_RGB[m][c])) * (rgb[c] / strength - float(MIX_RGB[m][c]));
      if (d < best) {
        best = d;
        mix = m;
      }
    }
  }
  for (int m = 0; m < NMIX; m++) mixE[m].setVisible(m == mix);
  if (mix >= 0) {
    const float h = level < 0.002f ? 0.002f : level;
    mixE[mix].setPosition({0, FILL_BOTTOM + h / 2, 0});
    mixE[mix].setScale({FILL_WIDTH, h, FILL_WIDTH});
  }
  float top = FILL_BOTTOM + level;
  // 붓는 중인 재료는 제 색의 가는 줄기로 흘러내린다
  for (int c = 0; c < LIQ_FOAM; c++) streamE[c].setVisible(c == pouring);
  if (pouring >= 0) {
    const float to = 0.48f;
    streamE[pouring].setPosition({0.02f, (top + to) / 2, 0});
    streamE[pouring].setScale({0.018f, to - top, 0.018f});
  }

  for (int k = 0; k < NFOAM; k++) foamE[k].setVisible(show && k < foamUsed);
  for (int k = 0; k < NICE; k++) iceE[k].setVisible(show && iceUsed);
  whipE.setVisible(show && whipUsed);
  for (int c = 0; c < NDOTC; c++)
    for (int k = 0; k < NDOT; k++) dotE[c][k].setVisible(show && dotUsed[c]);
  const bool steam = show && actKind == ACT_STEAM, fizz = show && actKind == ACT_FIZZ;
  const bool wisp = show && hot && !steam && !fizz;  // 뜨거운 음료에서 가늘게 오르는 김
  for (int j = 0; j < NPUFF; j++) puffE[j].setVisible(steam || fizz || (wisp && j < 3));
  stickE.setVisible(show && (actKind == ACT_STIR || actKind == ACT_STEAM || actKind == ACT_FIZZ));
  bagE.setVisible(show && teabag);
  stringE.setVisible(show && teabag);
  tagE.setVisible(show && teabag);
  bananaE.setVisible(show && bananaUsed);
  for (int c = 0; c < NGC; c++)
    for (int j = 0; j < NGRAIN; j++) grainE[c][j].setVisible(show && grainUsed[c]);
  for (int c = 0; c < NSL; c++)
    for (int j = 0; j < NSLICE; j++) sliceE[c][j].setVisible(show && sliceUsed[c]);
  for (int c = 0; c < NDZ; c++)
    for (int j = 0; j < NDRIZ; j++) drizE[c][j].setVisible(show && drizUsed[c]);
  if (show && teabag) teabagAge += dt;
  if (!show) return;

  // 얼음은 수면 가까이에 떠 있다 (음료가 없으면 바닥에)
  const float float0 = top - 0.03f < FILL_BOTTOM + 0.025f ? FILL_BOTTOM + 0.025f : top - 0.03f;
  for (int i = 0; i < nfill; i++) {
    const Fill& f = fills[i];
    if (f.form != FORM_ICE) continue;
    // 갈리는 동안: 점점 빨리 돌면서 가운데로 모이고, 음료 속으로 가라앉으며 작아진다
    const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), spin = b * b * BLEND_TURNS * 2 * PI, keep = 1 - b * b;
    for (int j = 0; j < NICE; j++) {
      const float wait = 0.07f * float(j), e = easeOut((f.age - wait) / DROP_TIME), a = float(j) * 1.047f + 0.4f + spin + swirl;
      // 흔드는 동안에는 얼음이 컵 안에서 튄다
      const float rattle = actKind == ACT_SHAKE ? 0.03f * env * fabsf(sinf(clock_ * 30 + float(j) * 1.3f)) : 0;
      const float y = float0 + (j % 2 ? 0.025f : -0.012f) + rattle, mid = FILL_BOTTOM + (top - FILL_BOTTOM) / 2;
      iceE[j].setVisible(f.age >= wait && keep > 0.03f);
      iceE[j].setPosition({0.045f * keep * cosf(a), y + (mid - y) * b + (1 - e) * DROP_FROM, 0.045f * keep * sinf(a)});
      iceE[j].setRotation({float(j) * 37.0f + (1 - e) * 200 + b * 900, float(j) * 53.0f + b * 700, float(j) * 71.0f});
      iceE[j].setScale({ICE_SIZE * keep, ICE_SIZE * keep, ICE_SIZE * keep});
    }
  }
  // 폼은 음료 위에 층으로 쌓이고, 휘핑과 토핑은 그 위에 떨어져 얹힌다
  for (int i = 0; i < nfill; i++) {
    const Fill& f = fills[i];
    if (f.form != FORM_LIQUID || f.color != LIQ_FOAM) continue;
    const float k = clampf(f.age / FILL_TIME, 0, 1), e = k * k * (3 - 2 * k), h = f.h * e < 0.002f ? 0.002f : f.h * e;
    foamE[f.slot].setPosition({0, top + h / 2, 0});
    foamE[f.slot].setScale({FILL_WIDTH, h, FILL_WIDTH});
    top += h;
  }
  for (int i = 0; i < nfill; i++) {
    const Fill& f = fills[i];
    if (f.form == FORM_BANANA) {
      // 통바나나: 위에서 떨어져 컵에 비스듬히 꽂힌다 (아래쪽은 음료에 잠긴다). 갈리면 돌면서 작아져 사라진다
      const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), keep = 1 - b * b, e = easeOut(f.age / DROP_TIME);
      const float bounce = f.age < DROP_TIME ? 0 : 0.012f * expf(-(f.age - DROP_TIME) * 7) * fabsf(sinf((f.age - DROP_TIME) * 16));
      bananaE.setVisible(keep > 0.03f);
      bananaE.setPosition({-0.012f * keep, top + 0.045f - 0.05f * b + bounce + (1 - e) * DROP_FROM, 0});
      bananaE.setRotation({(1 - e) * 120, b * b * BLEND_TURNS * 360, 24 + (1 - e) * 60});
      bananaE.setScale({keep, keep, keep});
    } else if (f.form == FORM_WHIP) {
      const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), keep = 1 - b * b;
      const float e = easeOut(f.age / DROP_TIME), k = (0.4f + 0.6f * e) * keep;
      whipE.setVisible(keep > 0.03f);
      // 휘핑은 컵을 꽉 채운 바닥 위에 몽글몽글한 덩이가 쌓인 모양이다 (원점이 음료 표면). 얹힌 뒤에 한 번 출렁인다
      const float wob = f.age < DROP_TIME ? 0 : 0.08f * expf(-(f.age - DROP_TIME) * 6) * sinf((f.age - DROP_TIME) * 18);
      whipE.setPosition({0, top - 0.04f * b + (1 - e) * DROP_FROM, 0});
      whipE.setRotation({0, b * b * BLEND_TURNS * 360, 0});
      whipE.setScale({k * (1 + wob * 0.5f), k * (1 - wob), k * (1 + wob * 0.5f)});
    } else if (f.form == FORM_DOTS) {
      const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), spin = b * b * BLEND_TURNS * 2 * PI, keep = 1 - b * b;
      for (int j = 0; j < NDOT; j++) {
        const float wait = 0.06f * float(j), e = easeOut((f.age - wait) / DROP_TIME), a = float(j) * 1.571f + 0.8f + float(f.color) + spin;
        const float y = top + (whipUsed ? 0.095f : 0.012f);
        dotE[f.color][j].setVisible(f.age >= wait && keep > 0.03f);
        dotE[f.color][j].setPosition({0.035f * keep * cosf(a), y - 0.03f * b + (1 - e) * DROP_FROM, 0.035f * keep * sinf(a)});
        dotE[f.color][j].setScale({0.024f * keep, 0.02f * keep, 0.024f * keep});
      }
    }
  }

  // 드리즐: 줄이 앞에서부터 그려지듯 이어진다. 휘핑 위라면 그 둥근 등을 따라 얹힌다. 초콜릿과 카라멜을 함께 뿌리면 서로 엇갈린다
  for (int i = 0; i < nfill; i++) {
    const Fill& f = fills[i];
    if (f.form != FORM_DRIZZLE) continue;
    const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), spin = b * b * BLEND_TURNS * 2 * PI, keep = 1 - b * b;
    const float turn = (f.color == DZ_CHOCO ? 0.0f : 1.2f) + spin, co = cosf(turn), si = sinf(turn);
    for (int j = 0; j < NDRIZ; j++) {
      const float u0 = float(j) / NDRIZ, u1 = float(j + 1) / NDRIZ;
      float x0, z0, x1, z1;
      drizAt(u0, x0, z0);
      drizAt(u1, x1, z1);
      const float mx = (x0 + x1) / 2 * keep, mz = (z0 + z1) / 2 * keep, len = hypotf(x1 - x0, z1 - z0) * keep;
      const float r2 = mx * mx + mz * mz, y = top + (whipUsed ? 0.112f - 11.0f * r2 : 0.003f) - 0.03f * b;
      drizE[f.color][j].setVisible(f.age >= u0 * DRIZ_TIME && keep > 0.03f);
      drizE[f.color][j].setPosition({mx * co + mz * si, y, -mx * si + mz * co});
      drizE[f.color][j].setRotation({0, (atan2f(-(z1 - z0), x1 - x0) + turn) * 180 / PI, 0});
      drizE[f.color][j].setScale({len + 0.004f, 0.004f * keep, 0.006f * keep});  // 토막끼리 살짝 겹쳐 줄이 끊기지 않는다
    }
  }

  // 알갱이와 슬라이스: 저마다 다른 때에 떨어져 다른 자리에 내려앉는다. 휘핑 위라면 그 둥근 등을 따라 얹힌다
  for (int i = 0; i < nfill; i++) {
    const Fill& f = fills[i];
    if (f.form != FORM_GRAIN && f.form != FORM_SLICE) continue;
    const float b = f.blend < 0 ? 0 : clampf(f.blend / BLEND_TIME, 0, 1), spin = b * b * BLEND_TURNS * 2 * PI, keep = 1 - b * b;
    const bool grain = f.form == FORM_GRAIN, fine = grain && (f.slot & 1), melt = grain && (f.slot & 2), sink = grain && (f.slot & 4);
    const int n = grain ? NGRAIN : f.slot;
    for (int j = n; !grain && j < NSLICE; j++) sliceE[f.color][j].setVisible(false);
    const float seed = float(f.color) + (grain ? 0.0f : 7.0f), reach = grain ? 0.066f : 0.042f;
    for (int j = 0; j < n; j++) {
      Entity& e = grain ? grainE[f.color][j] : sliceE[f.color][j];
      const float wait = scatter(j, seed + 1) * (grain ? GRAIN_SPREAD : 0.35f), t = (f.age - wait) / (grain ? GRAIN_FALL : DROP_TIME);
      const float a = float(j) * 2.39996f + seed + spin, r = reach * sqrtf((float(j) + 0.5f) / float(n)) * keep;
      // 휘핑은 가운데가 솟아 있다
      float rest = top + (whipUsed ? 0.108f - 11.0f * r * r : (grain ? 0.004f : 0.007f)) - 0.03f * b;
      if (sink) {
        // 알로에: 컵 바닥에 두 켜로 깔린다. 음료가 차면 셋에 하나는 수면까지 떠올라 보인다
        const float bed = FILL_BOTTOM + 0.008f + 0.013f * float(j % 2);
        rest = j % 3 == 0 && top - 0.003f > bed ? top - 0.003f : bed;
      }
      const float fall = clampf(t, 0, 1), y = rest + (1 - fall * fall) * DROP_FROM;
      float size = keep;
      if (melt) size *= 1 - clampf((f.age - wait - GRAIN_FALL - GRAIN_REST) / GRAIN_MELT, 0, 1);  // 음료에 녹아 사라진다
      e.setVisible(t >= 0 && size > 0.03f);
      e.setPosition({r * cosf(a) + (1 - fall) * 0.02f * sinf(float(j) * 1.7f), y, r * sinf(a)});
      if (grain) {
        const float s = (sink ? GRAIN_ALOE : (fine ? GRAIN_FINE : GRAIN_CHIP)) * (0.7f + 0.6f * scatter(j, seed + 2)) * size;
        e.setRotation({scatter(j, seed + 3) * 360 + (1 - fall) * 300, scatter(j, seed + 4) * 360, scatter(j, seed + 5) * 360});
        e.setScale({s, s * (fine || sink ? 1.0f : 0.6f), s});
      } else {
        // 슬라이스: 팔랑이며 떨어져, 살짝 기운 채 눕는다
        e.setRotation({(scatter(j, seed + 3) - 0.5f) * 28 + (1 - fall) * 200, scatter(j, seed + 4) * 360 + b * 500, (scatter(j, seed + 5) - 0.5f) * 28});
        e.setScale({size, size, size});
      }
    }
  }

  // 동작의 소품
  for (int j = 0; j < NPUFF && (steam || fizz || wisp); j++) {
    if (wisp && j >= 3) break;
    // 저마다 엇갈려 떠오르기를 되풀이한다 (u: 한 번 떠오르는 동안 0 → 1)
    const float u = wisp ? fmodf(clock_ * 0.3f + float(j) / 3, 1.0f) : fmodf(ph * (steam ? 3.0f : 4.0f) + float(j) / NPUFF, 1.0f);
    const float a = float(j) * 2.4f;
    if (wisp) {
      // 가는 김: 천천히 흔들리며 올라가다 옅어진다
      const float size = (0.018f + 0.03f * u) * (1 - u) * clampf(u * 6, 0, 1);
      puffE[j].setPosition({0.02f * cosf(a) + 0.012f * sinf(clock_ * 1.7f + a), top + 0.03f + 0.17f * u, 0.02f * sinf(a)});
      puffE[j].setScale({size, size * 1.5f, size});
    } else if (steam) {
      // 스팀: 노즐 둘레에서 굵은 김이 세차게 피어오른다
      const float r = 0.02f + 0.045f * u, size = (0.035f + 0.07f * u) * env * (1 - u * u);
      puffE[j].setPosition({r * cosf(a), top + 0.02f + 0.26f * u, r * sinf(a)});
      puffE[j].setScale({size, size, size});
    } else {
      // 기포: 수면에서 톡톡 튀어 올랐다가 꺼진다
      const float size = 0.016f * env * (1 - u);
      puffE[j].setPosition({0.05f * cosf(a + float(int(ph * 4)) * 1.9f), top + 0.006f + 0.07f * u * (2 - u), 0.05f * sinf(a + float(int(ph * 4)) * 1.9f)});
      puffE[j].setScale({size, size, size});
    }
  }
  // 들어왔다 나가는 소품은 처음과 끝에 위에서 내려오고 올라간다
  const float in = 1 - clampf((ph < 0.5f ? ph : 1 - ph) * 7, 0, 1), away = in * in * 0.3f;
  if (actKind == ACT_STIR) {
    // 머들러: 살짝 기운 채 컵 안을 세 바퀴 돈다
    const float a = ph * 3 * 2 * PI, tilt = 13;
    stickE.setPosition({0.022f * cosf(a), FILL_BOTTOM + 0.165f + away, 0.022f * sinf(a)});
    stickE.setRotation({tilt * sinf(a), 0, -tilt * cosf(a)});
    stickE.setScale({0.012f, 0.3f, 0.012f});
  } else if (actKind == ACT_STEAM) {
    // 스팀 노즐: 비스듬히 음료에 꽂혀 잘게 떤다
    stickE.setPosition({0.045f + 0.002f * sinf(clock_ * 80), top + 0.1f + away, 0});
    stickE.setRotation({0, 0, -20});
    stickE.setScale({0.016f, 0.3f, 0.016f});
  } else if (actKind == ACT_FIZZ) {
    // 탄산 주입 노즐: 가운데에 곧게 꽂혀 잘게 떤다
    stickE.setPosition({0.002f * sinf(clock_ * 70), FILL_BOTTOM + 0.17f + away, 0.002f * cosf(clock_ * 55)});
    stickE.setRotation({0, 0, 0});
    stickE.setScale({0.02f, 0.3f, 0.02f});
  }
  if (teabag) {
    // 티백: 떨어져 음료에 반쯤 잠긴다. 침출하는 동안에는 세 번 잠겼다 올라온다. 줄은 컵 테두리를 넘어 밖의 꼬리표로 이어진다
    const float e = easeOut(teabagAge / DROP_TIME), dip = actKind == ACT_STEEP ? 0.03f + 0.045f * cosf(ph * 3 * 2 * PI) * (1 - in) : 0;
    const float bx = 0.025f, by = top + 0.006f + dip + (1 - e) * DROP_FROM, rimX = 0.09f, rimY = 0.262f;
    bagE.setPosition({bx, by, 0});
    bagE.setRotation({0, 20, 5 * sinf(clock_ * 2.5f)});
    const float dx = rimX - bx, dy = rimY - (by + 0.02f), len = hypotf(dx, dy);
    stringE.setPosition({bx + dx / 2, by + 0.02f + dy / 2, 0});
    stringE.setRotation({0, 0, -atan2f(dx, dy) * 180 / PI});
    stringE.setScale({0.003f, len, 0.003f});
    tagE.setPosition({rimX + 0.012f, rimY - 0.03f + 0.003f * sinf(clock_ * 2.5f), 0});
    tagE.setRotation({0, 0, -6 + 4 * sinf(clock_ * 2.5f)});
  }
}

/// 제조순서의 k번째 단계를 재료와 추가 정보(기준선 → 펌프 수 → 1펌프 용량)로 나눈다.
void analyzeStep(const Drink& d, int k, StepInfo& si, bool* qtyAsked) {
  std::string s = d.steps[k], ml;
  si.nsub = 0;
  const size_t open = s.rfind('(');
  if (open != std::string::npos && open > 0 && s.back() == ')') {
    const std::string in = s.substr(open + 1, s.size() - open - 2);
    for (int i = 0; i < NPUMP_ML; i++)
      if (in == PUMP_ML[i]) ml = in;
    if (!ml.empty()) s.erase(open);
  }
  int family = -1, value = 0;
  for (const WholeRule& r : LINE_WHOLE) {
    if (s != r.text) continue;
    s = r.base;
    family = r.family;
    value = r.value;
  }
  const LineRule* line = nullptr;
  for (const LineRule& r : LINE_PREFIX) {
    if (family >= 0) break;
    if (s.rfind(r.text, 0) != 0) continue;
    line = &r;
    s.erase(0, strlen(r.text));
    break;
  }
  for (const LineRule& r : LINE_SUFFIX) {
    const size_t len = strlen(r.text);
    if (family >= 0 || line || s.size() <= len || s.compare(s.size() - len, len, r.text) != 0) continue;
    line = &r;
    s.erase(s.size() - len);
  }
  si.base = s;
  if (line) {
    family = line->family;
    value = line->value;
  }

  if (family >= 0) {
    Sub& q = si.sub[si.nsub++];
    q.title = family == 6 || family >= FIRST_AMOUNT_FAMILY ? "얼마나 넣을까요?" : "어디까지 넣을까요?";
    q.n = 0;
    while (q.n < 6 && LINE_FAMILY[family][q.n]) {
      q.opt[q.n] = LINE_FAMILY[family][q.n];
      q.n++;
    }
    q.answer = value;
  }
  // 이 재료의 수량(샷 · 펌프 · 티백 수)이 적혀 있으면 여기서 묻는다 ("바닐라 시럽 펌프" ↔ "컵에 바닐라 시럽")
  const std::string key = nospace(s);
  const char* PUMP = " 펌프";
  for (int j = 0; j < qtyCount(d); j++) {
    if (qtyAsked[j]) continue;
    std::string label = d.qty[j].label, unit;
    const size_t p = label.rfind(PUMP);
    const bool pump = p != std::string::npos && p + strlen(PUMP) == label.size();
    if (pump) label.erase(p);
    const size_t par = label.find('(');
    if (par != std::string::npos) {
      unit = label.substr(par);
      label.erase(par);
    }
    if (key.find(nospace(label)) == std::string::npos) continue;
    qtyAsked[j] = true;
    Sub& q = si.sub[si.nsub++];
    q.title = (pump ? "펌프 수는?  " : "수량" + unit + "은?  ") + SIZE_SERIES[d.sizeSet];
    q.n = qtyOptions(d, d.qty[j], q.opt, q.answer);
    break;
  }
  if (!ml.empty()) {
    Sub& q = si.sub[si.nsub++];
    q.title = "1펌프는 몇 ml?";
    q.n = NPUMP_ML;
    for (int i = 0; i < NPUMP_ML; i++) {
      q.opt[i] = PUMP_ML[i];
      if (ml == PUMP_ML[i]) q.answer = i;
    }
  }
}

/// 글에서 처음 나오는 양("100/140/150ml")의 자리. 없으면 false.
bool mlValue(const std::string& s, size_t& pos, size_t& len) {
  const size_t end = s.find("ml");
  if (end == std::string::npos) return false;
  pos = end;
  while (pos > 0 && strchr("0123456789./", s[pos - 1])) pos--;
  len = end + 2 - pos;
  return pos < end;
}

/// 음료의 제조순서를 단계마다 재료와 추가 정보로 나눈다. 수량과, 양을 적은 유의사항(at)도 맞는 재료에 붙인다.
void analyzeDrink() {
  Work& w = work;
  const Drink& d = *w.d;
  const int ns = stepCount(d);
  for (int j = 0; j < 3; j++) w.qtyAsked[j] = w.noteAsked[j] = false;
  for (int k = 0; k < ns; k++) analyzeStep(d, k, w.step[k], w.qtyAsked);

  for (int j = 0; j < noteCount(d); j++) {
    const Note& note = d.notes[j];
    size_t pos, len;
    if (!note.at || !mlValue(note.truth, pos, len)) continue;
    const std::string truth = note.truth, value = truth.substr(pos, len), at = nospace(note.at);
    for (int k = 0; k < ns; k++) {
      StepInfo& si = w.step[k];
      if (nospace(si.base).find(at) == std::string::npos) continue;
      w.noteAsked[j] = true;
      // 같은 양을 이미 묻는 재료라면 (1펌프 용량 따위) 한 번만 묻는다
      bool same = si.nsub >= MAXSUB;
      for (int s = 0; s < si.nsub; s++) same = same || si.sub[s].opt[si.sub[s].answer] == value;
      if (same) break;
      Sub& q = si.sub[si.nsub++];
      q.plain = true;
      q.title = truth.substr(0, pos) + "?" + truth.substr(pos + len);
      // 보기: 정답, 틀린 설명의 양, 그리고 같은 꼴("a/b/c")로 적힌 다른 음료의 양
      std::string picks[4];
      picks[0] = value;
      int n = 1;
      const auto add = [&](const char* text) {
        size_t p2, l2;
        if (!text || n >= 4 || !mlValue(text, p2, l2)) return;
        const std::string v = std::string(text).substr(p2, l2);
        bool skip = (v.find('/') == std::string::npos) != (value.find('/') == std::string::npos);
        for (int i = 0; i < n; i++) skip = skip || picks[i] == v;
        if (!skip) picks[n++] = v;
      };
      add(note.lie);
      for (int tries = 0; tries < 80 && n < 4; tries++) {
        const Drink& o = DRINKS[rndInt(NDRINK)];
        const Note& other = o.notes[rndInt(3)];
        if (!other.truth || !other.at) continue;
        add(rnd() < 0.5f ? other.truth : other.lie);
      }
      int perm[4] = {0, 1, 2, 3};
      shuffle(perm, n);
      for (int i = 0; i < n; i++) {
        q.opt[i] = picks[perm[i]];
        if (perm[i] == 0) q.answer = i;
      }
      q.n = n;
      break;
    }
  }
}

/// O/X로 낼 유의사항 가운데 from번째부터 찾은 것. 없으면 -1.
int nextNote(const Drink& d, int from) {
  for (int j = from; j < noteCount(d); j++)
    if (!work.noteAsked[j]) return j;
  return -1;
}

/// 수량 단계에서 from번째부터 찾은, 아직 묻지 않은 수량. 없으면 -1.
int nextQty(const Drink& d, int from) {
  for (int j = from; j < qtyCount(d); j++)
    if (!work.qtyAsked[j]) return j;
  return -1;
}

void setupQuestion() {
  Work& w = work;
  const Drink& d = *w.d;
  w.nopt = 0;
  w.wrongHere = 0;
  w.next = 0;
  w.pick = -1;
  w.subIdx = 0;
  answerHold = ANSWER_HOLD;
  int perm[MAXOPT];
  for (int i = 0; i < MAXOPT; i++) perm[i] = i;
  // 마킹 때부터 나눠 둔다: 주문서가 수량 단계가 있는지를 처음부터 안다
  if (w.stage == ST_MARK || w.stage == ST_BUILD) {
    analyzeDrink();
    fillReset();  // 제조순서의 재료는 아직 하나도 담기 전이다
  }

  if (w.stage == ST_MARK) {
    w.prompt = "컵에 적을 마킹(약어)은?";
    std::string marks[4];
    marks[0] = d.mark;
    int n = 1;
    for (int tries = 0; tries < 300 && n < 4; tries++) {
      const char* m = DRINKS[rndInt(NDRINK)].mark;
      bool dup = false;
      for (int k = 0; k < n; k++) dup = dup || marks[k] == m;
      if (!dup) marks[n++] = m;
    }
    shuffle(perm, n);
    for (int i = 0; i < n; i++) {
      w.opt[i] = marks[perm[i]];
      if (perm[i] == 0) w.answer = i;
    }
    w.nopt = n;
  } else if (w.stage == ST_BUILD) {
    w.prompt = "분류를 고르고, 넣는 순서대로 재료를 눌러 주세요";
    const int ns = stepCount(d);
    std::string name[MAXITEM];
    int n = 0, count[NGROUP] = {};
    for (int k = 0; k < ns; k++) {
      bool dup = false;
      for (int i = 0; i < n; i++) dup = dup || name[i] == w.step[k].base;
      if (dup) continue;  // 같은 재료를 두 번 넣는 음료는 버튼 하나를 두 번 누른다
      name[n++] = w.step[k].base;
      count[groupOf(w.step[k].base)]++;
    }
    // 분류마다 가짜 재료를 섞어 GROUP_ITEMS개까지 채운다
    int order[MAXITEM];
    const int nd = NDECOY < MAXITEM ? NDECOY : MAXITEM;
    for (int i = 0; i < nd; i++) order[i] = i;
    shuffle(order, nd);
    for (int i = 0; i < nd && n < MAXITEM; i++) {
      const std::string decoy = DECOYS[order[i]], key = nospace(decoy);
      const int g = groupOf(decoy);
      if (count[g] >= GROUP_ITEMS) continue;
      if (decoy == "스팀" && !d.iced) continue;  // 따뜻한 음료는 우유를 데우는 것이 당연해서, 가짜로 내면 헷갈린다
      bool clash = false;
      for (int k = 0; k < ns; k++) {
        const std::string real = nospace(w.step[k].base);
        clash = clash || real.find(key) != std::string::npos || key.find(real) != std::string::npos;
        // "향 시럽"은 어느 시럽이든 되므로 다른 시럽을 가짜로 섞지 않는다
        clash = clash || (w.step[k].base == "향 시럽" && g == ING_SYRUP);
      }
      if (clash) continue;
      name[n++] = decoy;
      count[g]++;
    }
    for (int i = 0; i < n; i++) order[i] = i;
    shuffle(order, n);
    for (int i = 0; i < n; i++) {
      w.item[i] = name[order[i]];
      w.itemGroup[i] = groupOf(w.item[i]);
      w.itemFlash[i] = 0;
    }
    w.nitem = n;
    w.tab = 0;
  } else if (w.stage == ST_QTY) {
    // 사이즈 하나가 아니라 그 메뉴의 수량 전체를 묻는다: "1/2/3/4"
    const Qty& q = d.qty[w.idx];
    char b[160];
    snprintf(b, sizeof(b), "%s — %s = ?", q.label, SIZE_SERIES[d.sizeSet]);
    w.prompt = b;
    w.nopt = qtyOptions(d, q, w.opt, w.answer);
  } else {
    w.note = &d.notes[w.idx];
    w.noteTruth = !w.note->lie || rnd() < 0.5f;
    w.prompt = w.noteTruth ? w.note->truth : w.note->lie;
    w.opt[0] = "O";
    w.opt[1] = "X";
    w.answer = w.noteTruth ? 0 : 1;
    w.nopt = 2;
  }
}

void startWork(int id) {
  Work& w = work;
  const Cust& c = cust[id];
  w.on = true;
  w.cust = id;
  w.d = c.d;
  w.size = c.size;
  w.stage = ST_MARK;
  w.idx = 0;
  w.mistakes = 0;
  w.fb = 0;
  setupQuestion();
}

void mistake() {
  work.mistakes++;
  combo = 0;
  sfxWrong.playSound();
  if (!practice && work.cust >= 0) cust[work.cust].patience -= 4.0f;
}

void feedback(bool ok, const std::string& s, float seconds) {
  work.fbOk = ok;
  work.fbText = s;
  work.fb = seconds;
  work.fbAge = 0;
}

void finishDrink() {
  Work& w = work;
  if (study) {
    studyResult[studyDrink] = w.mistakes ? 2 : 1;
    if (w.mistakes) snprintf(studyMsg, sizeof(studyMsg), "%s 완성! 실수 %d번 — 한 번 더 해 보세요", w.d->name, w.mistakes);
    else snprintf(studyMsg, sizeof(studyMsg), "%s 완성! 실수 없이 완벽해요", w.d->name);
    w.on = false;
    jumpT = JUMP_TIME;
    state = MENU;
    return;
  }
  Cust& c = cust[w.cust];
  const int index = int(w.d - DRINKS);
  if (w.mistakes == 0 && index >= 0 && index < MAXDRINK) cleared[index] = true;
  const float ratio = practice ? 1.0f : clampf(c.patience / c.maxPatience, 0, 1);
  int gain = w.d->price + 600 * w.size + int(ratio * 10) * 100 - 400 * w.mistakes;
  if (w.mistakes == 0) {
    combo++;
    perfect++;
    gain += 300 * (combo > 5 ? 5 : combo);
  }
  if (gain < 1000) gain = 1000;
  score += gain;
  served++;
  const Vec3 at{SLOT_X[c.slot], 1.6f, SLOT_Z};
  popupAt(("+" + won(gain)).c_str(), at, "#ffe9a8");
  if (w.mistakes == 0) popupAt(combo >= 2 ? "완벽해요! 콤보" : "완벽해요!", at, "#a8f0c0", 40);
  flyT = 0;
  flyX = SLOT_X[c.slot];
  flyCust = w.cust;
  w.on = false;
  jumpT = JUMP_TIME;
}

void advance() {
  Work& w = work;
  const Drink& d = *w.d;
  if (w.stage == ST_QTY && nextQty(d, w.idx + 1) >= 0) {
    w.idx = nextQty(d, w.idx + 1);
  } else if (w.stage == ST_NOTE && nextNote(d, w.idx + 1) >= 0) {
    w.idx = nextNote(d, w.idx + 1);
  } else {
    w.stage++;
    w.idx = 0;
    // 수량은 제조순서에서 재료를 넣을 때 묻는다. 어느 재료에도 붙지 못한 수량이 있을 때만 수량 단계를 거친다
    if (w.stage == ST_QTY) {
      if (nextQty(d, 0) < 0) w.stage = ST_NOTE;
      else w.idx = nextQty(d, 0);
    }
    // O/X로 낼 유의사항이 없는 음료는 제조순서에서 바로 완성된다
    if (w.stage == ST_NOTE) {
      if (nextNote(d, 0) < 0) w.stage = ST_DONE;
      else w.idx = nextNote(d, 0);
    }
  }
  if (w.stage >= ST_DONE) finishDrink();
  else setupQuestion();
}

/// 제조순서의 한 단계를 다 넣었다.
void stepDone() {
  Work& w = work;
  w.pick = -1;
  w.subIdx = 0;
  w.wrongHere = 0;
  fillAdd(w.step[w.next].base);
  w.next++;
  if (w.next == stepCount(*w.d)) feedback(true, "제조 완료!", 0.6f);
}

/// 재료 i를 넣을 수 있는가: 0 이 음료의 재료가 아니다, 1 이미 다 넣었다, 2 넣을 것이 남았다.
int itemState(int i) {
  const Work& w = work;
  int st = 0;
  for (int k = 0; k < stepCount(*w.d); k++)
    if (w.step[k].base == w.item[i]) st = k >= w.next ? 2 : (st ? st : 1);
  return st;
}

/// 제조순서: 탭에서 재료 i를 눌렀다. 맞는 재료에 추가 정보가 있으면 이어서 그것을 묻는다.
void chooseItem(int i) {
  Work& w = work;
  if (!w.on || w.fb > 0 || w.pick >= 0 || i < 0 || i >= w.nitem || itemState(i) == 1) return;
  asked++;
  if (w.item[i] == w.step[w.next].base) {
    correct++;
    w.wrongHere = 0;
    if (w.step[w.next].nsub) {
      w.pick = i;
      w.subIdx = 0;
      for (int k = 0; k < 6; k++) w.subFlash[k] = 0;
    } else {
      stepDone();
    }
  } else {
    mistake();
    w.itemFlash[i] = 0.5f;
    w.wrongHere++;
    say(itemState(i) ? "아직 넣을 차례가 아니에요!" : "이 음료에는 들어가지 않아요!");
  }
}

/// 제조순서: 재료의 추가 정보(기준선, 펌프 수, 1펌프 용량)에서 보기 j를 눌렀다.
void chooseSub(int j) {
  Work& w = work;
  if (!w.on || w.fb > 0 || w.pick < 0) return;
  const StepInfo& si = w.step[w.next];
  if (j < 0 || j >= si.sub[w.subIdx].n) return;
  asked++;
  if (j == si.sub[w.subIdx].answer) {
    correct++;
    w.wrongHere = 0;
    for (int k = 0; k < 6; k++) w.subFlash[k] = 0;
    if (++w.subIdx >= si.nsub) stepDone();
  } else {
    mistake();
    w.subFlash[j] = 0.5f;
    w.wrongHere++;
    say("아니에요, 다시 골라 보세요!");
  }
}

void choose(int i) {
  Work& w = work;
  if (!w.on || w.fb > 0 || i < 0) return;
  const Drink& d = *w.d;

  if (w.stage == ST_BUILD) {
    // 숫자키: 지금 보이는 것(추가 정보의 보기, 아니면 연 탭의 재료) 가운데 i번째
    if (w.pick >= 0) {
      chooseSub(i);
      return;
    }
    for (int k = 0; k < w.nitem; k++)
      if (w.itemGroup[k] == w.tab && i-- == 0) chooseItem(k);
    return;
  }
  if (i >= w.nopt) return;

  asked++;
  const bool ok = i == w.answer;
  if (ok) correct++;
  else mistake();
  char b[320];
  if (w.stage == ST_MARK) {
    snprintf(b, sizeof(b), "%s의 마킹은 「%s」", d.name, d.mark);
    feedback(ok, b, ok ? 0.7f : 3.5f);
  } else if (w.stage == ST_QTY) {
    const Qty& q = d.qty[w.idx];
    snprintf(b, sizeof(b), "%s: %s = %s", q.label, SIZE_SERIES[d.sizeSet], series(d, q).c_str());
    feedback(ok, b, ok ? 1.0f : 4.0f);
  } else {
    feedback(ok, w.note->truth, ok ? (w.noteTruth ? 0.8f : 2.4f) : 4.5f);
  }
}

// ---------------------------------------------------------------- 게임 진행

void newGame(bool practiceMode) {
  state = PLAY;
  practice = practiceMode;
  study = false;
  hearts = MAX_HEARTS;
  score = combo = served = perfect = lost = asked = correct = arrivals = 0;
  elapsed = 0;
  spawnTimer = 0.6f;
  for (int i = 0; i < NCUST; i++) {
    cust[i].active = false;
    cust[i].cup.setVisible(false);
  }
  for (int i = 0; i < NSLOT; i++) slotOwner[i] = -1;
  dark = 0;
  ghostWait = ghostDone = false;
  shockT = 0;
  for (int i = 0; i < MAXDRINK; i++) {
    cleared[i] = false;
    shown[i] = 0;
  }
  for (int i = 0; i < 8; i++) popups[i].t = 0;
  work.on = false;
  flyT = -1;
  flyCust = -1;
  toastT = 0;
  jumpT = 0;
}

/// 학습 모드의 메뉴판을 연다.
void openStudy() {
  newGame(true);
  study = true;
  state = MENU;
  studyMsg[0] = 0;
}

/// 학습 모드에서 고른 음료를 만들기 시작한다.
void startStudy(int drink) {
  Work& w = work;
  studyDrink = drink;
  w.on = true;
  w.cust = -1;
  w.d = &DRINKS[drink];
  w.size = rndInt(SIZE_COUNT[w.d->sizeSet]);
  w.stage = ST_MARK;
  w.idx = 0;
  w.mistakes = 0;
  w.fb = 0;
  setupQuestion();
  state = PLAY;
}

void endGame() {
  state = OVER;
  work.on = false;
  flyT = -1;
  if (!practice && score > best) best = score;
  sfxOver.playSound();
}

/// 손님이 오가고, 완성한 컵을 내주고, 다음 주문을 연다. 영업이 끝났으면 false.
bool runShop(float dt) {
  // 손님이 온다
  // 카운터가 비면 줄 서 있던 손님이 바로 앞으로 나온다
  for (int i = 0; i < NCUST && slotOwner[0] < 0; i++) {
    Cust& c = cust[i];
    if (!c.active || !c.queued) continue;
    c.queued = false;
    c.slot = 0;
    slotOwner[0] = i;
    if (c.st == 3) {
      c.st = 0;
      c.leg = 1;
    }
  }
  // 주문은 한 명씩 받고, 다음 손님은 뒤에서 기다린다
  int here = 0;
  bool ghostHere = false;  // 유령 우사기가 있는 동안에는 (사라지는 중에도) 다른 손님이 오지 않는다
  for (int i = 0; i < NCUST; i++) {
    here += cust[i].active && cust[i].st != 2;
    ghostHere = ghostHere || (cust[i].active && isGhost(i));
  }
  if (ghostWait) {
    // 유령 차례다. 있던 손님이 모두 나가면 곧바로 불이 꺼진다
    spawnCustomer();
    if (!ghostWait) spawnTimer = NEXT_CUSTOMER;
  } else if (here < 2 && !ghostHere) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnCustomer();
      spawnTimer = NEXT_CUSTOMER;
    }
  }

  for (int i = 0; i < NCUST; i++) {
    Cust& c = cust[i];
    if (!c.active) continue;
    c.phase += dt;
    if (isGhost(i) && c.st != 1) {
      c.ghostT += dt;
      if (c.st == 0 && c.ghostT >= GHOST_APPEAR) {
        // 캄캄해지면 문 앞에 나타나, 다른 손님이 걸어오는 길을 따라 날아온다
        if (c.leg == 0) {
          if (walk(c, DOOR_X, AISLE_Z, dt)) c.leg = 1;
        } else if (walk(c, SLOT_X[0], SLOT_Z, dt)) {
          c.st = 1;  // 카운터 앞에 닿으면 주문한다
          sfxArrive.playSound();
        }
      } else if (c.st == 2 && c.ghostT >= GHOST_FADE) c.active = false;
    } else if (c.st == 0) {
      // 줄은 걸어 들어오는 길(통로에서 카운터 앞 자리로 가는 선) 위에, 앞 손님 바로 뒤에 선다
      const float qx = DOOR_X - SLOT_X[0], qz = AISLE_Z - SLOT_Z, qd = sqrtf(qx * qx + qz * qz);
      const float tx = c.queued ? SLOT_X[0] + qx / qd * QUEUE_GAP : SLOT_X[0], tz = c.queued ? SLOT_Z + qz / qd * QUEUE_GAP : SLOT_Z;
      if (c.leg == 0) {
        if (walk(c, DOOR_X, AISLE_Z, dt)) c.leg = 1;
      } else if (walk(c, tx, tz, dt)) {
        if (c.queued) c.st = 3;
        else {
          c.st = 1;  // 카운터 앞에 서자마자 주문한다
          sfxArrive.playSound();
        }
      }
    } else if (c.st == 3) {
      // 걸어오던 쪽(앞 손님 쪽)을 본 채로 기다린다
    } else if (c.st == 1) {
      c.yaw += wrapDeg(180 - c.yaw) * clampf(dt * 8, 0, 1);
      // 정답 설명을 읽는 동안에는 기다려 준다
      if (!practice && flyCust != i && !(work.on && work.fb > 0)) c.patience -= dt;
      if (c.patience <= 0) {
        popupAt("기다리다 가 버렸어요…", {SLOT_X[c.slot], 1.6f, SLOT_Z}, "#ff9a8a");
        if (work.on && work.cust == i) work.on = false;
        leave(c, false);
        sfxLeave.playSound();
        combo = 0;
        lost++;
        hearts--;
        if (hearts <= 0) {
          hearts = 0;
          endGame();
          return false;
        }
      }
    } else {
      // 나갈 때는 줄 선 손님과 겹치지 않게 조금 비켜서 간다
      if (c.leg == 0) {
        if (walk(c, DOOR_X, AISLE_Z + LEAVE_SIDE, dt)) c.leg = 1;
      } else if (walk(c, DOOR_X, DOOR_Z, dt)) {
        c.active = false;
        c.cup.setVisible(false);
      }
    }
  }

  // 완성한 컵을 내준다
  if (flyT >= 0) {
    flyT += dt / 0.55f;
    if (flyT >= 1) {
      flyT = -1;
      if (flyCust >= 0 && cust[flyCust].active && cust[flyCust].st == 1) leave(cust[flyCust], true);
      flyCust = -1;
    }
  }

  // 가장 먼저 온 손님의 음료부터 만든다
  if (!work.on && flyT < 0) {
    int first = -1;
    for (int i = 0; i < NCUST; i++)
      if (cust[i].active && cust[i].st == 1 && (first < 0 || cust[i].order < cust[first].order)) first = i;
    if (first >= 0) startWork(first);
  }
  return true;
}

void play(float dt) {
  elapsed += dt;
  if (!study && !runShop(dt)) return;

  if (work.on) {
    Work& w = work;
    for (int i = 0; i < MAXITEM; i++)
      if (w.itemFlash[i] > 0) w.itemFlash[i] -= dt;
    for (int i = 0; i < 6; i++)
      if (w.subFlash[i] > 0) w.subFlash[i] -= dt;
    if (w.fb > 0) {
      // 정답은 잠깐 보여 주고 넘어가고, 오답은 설명을 다 읽고 누를 때까지 기다린다
      if (w.fbOk) w.fb -= dt;
      w.fbAge += dt;
      if (w.fbAge > (w.fbOk ? 0.3f : 0.6f) && (clicked || keyHit[K_SPACE] || keyHit[K_ENTER])) w.fb = 0;
      if (w.fb <= 0) {
        w.fb = 0;
        clicked = false;  // 넘기려고 누른 것이 새 문제의 보기까지 누르지 않게 한다
        advance();
      }
    } else {
      for (int k = 0; k < 10; k++)
        if (keyHit[k]) choose(k);
      if (w.on && w.stage == ST_NOTE) {
        if (keyHit[K_O]) choose(0);
        else if (keyHit[K_X]) choose(1);
      }
      if (w.on && w.stage == ST_BUILD && w.pick < 0) {
        if (keyHit[K_LEFT]) w.tab = (w.tab + NGROUP - 1) % NGROUP;
        if (keyHit[K_RIGHT]) w.tab = (w.tab + 1) % NGROUP;
      }
    }
  }
}

// ---------------------------------------------------------------- 3D

void update3D(float dt) {
  clock_ += dt;

  // 바리스타: 영업 중에는 손님 쪽(+Z)을, 쉬는 동안에는 카메라 쪽을 본다
  faceYaw += wrapDeg((state == PLAY ? 0.0f : 180.0f) - faceYaw) * clampf(dt * 6, 0, 1);
  if (jumpT > 0) jumpT -= dt;
  const float lift = jumpT > 0 ? sinf((1 - jumpT / JUMP_TIME) * PI) * 0.35f : 0.0f;
  player.setPosition({USAGI_X, USAGI_Y + lift, USAGI_Z});
  player.setRotation({bowDeg, faceYaw + 180, 0});  // 모델은 -Z를 바라보고 만들어졌다. bowDeg는 인사할 때만 0이 아니다
  const int want = jumpT > 0 ? 2 : 0;
  if (want != anim) {
    anim = want;
    if (anim == 2) {
      player.playAnimation("Jump", false);
      jumpClipT = 0;
    } else player.playAnimation("Idle", true);
  }
  if (anim == 2) {
    jumpClipT += dt;
    const float f = clampf(jumpClipT / JUMP_CLIP, 0, 1) * (JUMP_KEYS - 1);
    const int k = f >= JUMP_KEYS - 1 ? JUMP_KEYS - 2 : int(f);
    const float u = f - k, w = clampf(jumpClipT / ANIM_BLEND, 0, 1);
    outfitY = (JUMP_Y[k] + (JUMP_Y[k + 1] - JUMP_Y[k]) * u) * w;
    outfitPitch = (JUMP_PITCH[k] + (JUMP_PITCH[k + 1] - JUMP_PITCH[k]) * u) * w;
  } else {
    const float keep = clampf(1 - dt / ANIM_BLEND, 0, 1);  // Idle로 섞여 돌아가는 동안
    outfitY *= keep;
    outfitPitch *= keep;
  }
  outfit.setPosition({USAGI_X, USAGI_Y + lift, USAGI_Z});
  outfit.setRotation({bowDeg, faceYaw + 180, 0});
  outfitTilt.setPosition({0, outfitY, 0});
  outfitTilt.setRotation({outfitPitch, 0, 0});

  // 유령 우사기가 있으면 매장 불을 끄고, 들고 온 조명과 그 빛의 반구만 남긴다
  int ghost = -1;
  for (int i = 0; i < NCUST; i++)
    if (cust[i].active && isGhost(i) && (state == PLAY || state == OVER)) ghost = i;
  float darkWant = ghost >= 0 && cust[ghost].st != 2 ? 1.0f : 0.0f, darkRate = 2.5f;
  if (ghost >= 0 && cust[ghost].st == 0 && cust[ghost].ghostT < GHOST_FLICKER) {
    // 꺼지기 전에 불이 몇 번 깜빡인다
    darkWant = fmodf(cust[ghost].ghostT, 0.3f) < 0.17f ? 0.9f : 0.15f;
    darkRate = 14;
  }
  dark += clampf(darkWant - dark, -dt * darkRate, dt * darkRate);
  const bool lit = dark < 0.5f;
  if (lit != shopLit) {
    shopLit = lit;
    lightShop(lit);
  }
  float ghostSize = 0;  // 0 안 보임 ~ 1 다 나타남
  if (ghost >= 0) {
    const Cust& g = cust[ghost];
    if (g.st == 0) ghostSize = clampf((g.ghostT - GHOST_APPEAR) / 0.7f, 0, 1);  // 캄캄해지고 조금 뒤에 문 앞에서
    else if (g.st == 2) ghostSize = clampf(1 - g.ghostT / GHOST_FADE, 0, 1);
    else ghostSize = 1;
    if (ghostSize > 0.01f) ghostLight.setPosition({g.x, 1.85f, g.z - 1.0f});
    ghostDome.setPosition({g.x, 0.02f, g.z});
    const float r = 3.7f * (0.15f + 0.85f * ghostSize) * (1 + 0.03f * sinf(clock_ * 2.2f));
    ghostDome.setScale({r, r, r});
    project({g.x, 1.1f, g.z}, darkX, darkY);
  }
  if (ghostSize <= 0.01f) ghostLight.setPosition({0, LIGHT_AWAY, 0});
  ghostDome.setVisible(ghostSize > 0.01f);

  for (int i = 0; i < NCUST; i++) {
    Cust& c = cust[i];
    const bool on = c.active && (state == PLAY || state == OVER);
    if (on && isGhost(i)) {
      // 걷지 않는다. 문 앞에서 커지며 나타나, 떠서 날아오고, 카운터 앞에서 둥실거리다가, 작아지며 사라진다
      c.e.setVisible(ghostSize > 0.01f);
      const float k = CUST_SCALE * (ghostSize < 0.02f ? 0.02f : ghostSize);
      const float flyLift = c.x == SLOT_X[0] && c.z > SLOT_Z + 1.2f ? GHOST_FRONT_FLY : GHOST_FLY;  // 정면으로 올 때는 테이블보다 높이 난다
      ghostLift += ((c.st == 0 ? flyLift : GHOST_HOVER) - ghostLift) * clampf(dt * 3, 0, 1);
      c.e.setPosition({c.x + 0.04f * sinf(c.phase * 1.3f), ghostLift + 0.08f * sinf(c.phase * 2.2f) + (1 - ghostSize) * 0.5f, c.z});
      c.e.setRotation({0, c.yaw + 180 + (1 - ghostSize) * 360 + 6 * sinf(c.phase * 1.7f), 4 * sinf(c.phase * 1.3f)});  // 빙글 돌며 나타나 좌우로 흔들린다
      c.e.setScale({k, k, k});
      if (c.anim != 0) {
        c.anim = 0;
        c.e.playAnimation("Idle", true);
      }
      continue;
    }
    c.e.setVisible(on);
    if (!on) continue;
    float y = 0;
    if (c.st == 1 && !practice && c.patience < c.maxPatience * 0.25f) y = fabsf(sinf(c.phase * 12)) * 0.06f;  // 발을 동동
    if (c.st == 2 && c.happy) y = fabsf(sinf(c.phase * 6)) * 0.12f;
    // 유령 우사기는 연출이 아닐 때에도 뛰지 않고 떠서 날아다닌다
    const bool floats = CUST_KIND[i] == KIND_GHOST;
    const bool moving = c.st == 0 || c.st == 2;
    if (floats) y += (moving ? GHOST_FLY : GHOST_HOVER) + 0.08f * sinf(c.phase * 2.2f);
    c.e.setPosition({c.x, KIND_FEET[CUST_KIND[i]] * CUST_SCALE + y, c.z});
    c.e.setRotation({0, c.yaw + 180 + (floats ? 6 * sinf(c.phase * 1.7f) : 0.0f), floats ? 4 * sinf(c.phase * 1.3f) : 0.0f});  // 모델은 -Z를 바라보고 만들어졌다
    c.e.setScale({CUST_SCALE, CUST_SCALE, CUST_SCALE});
    const int wantAnim = c.st == 1 || c.st == 3 || state != PLAY || floats ? 0 : 1;
    if (wantAnim != c.anim) {
      c.anim = wantAnim;
      c.e.playAnimation(wantAnim ? "Run" : "Idle", true);
    }
  }

  // 만드는 컵
  const bool cupOn = state == PLAY && (work.on || flyT >= 0);
  makeCup.setVisible(cupOn);
  // 마킹할 때는 종이컵, 그 뒤로는 안이 보이는 투명 컵이다. 재료를 담는 동안에는 컵을 키워 잘 보이게 한다
  const bool paper = cupOn && flyT < 0 && work.stage == ST_MARK;
  if (cupOn) {
    const float wantScale = flyT < 0 && work.stage == ST_BUILD ? CUP_BUILD_SCALE : CUP_SCALE;
    cupScale += (wantScale - cupScale) * clampf(dt * 6, 0, 1);
    if (steamWait > 0) {
      steamWait -= dt;
      if (steamWait <= 0) {
        actKind = ACT_STEAM;
        actT = 0;
        hot = true;
      }
    }
    if (actKind) {
      actT += dt;
      if (actT >= ACT_TIME[actKind]) actKind = ACT_NONE;
    }
    // 동작마다 컵이 움직이는 모양 (위치의 어긋남과 기울기)
    const float ph = actPhase(), env = sinf(PI * ph);
    float ox = 0, oy = 0, tiltX = 0, tiltZ = 0;
    switch (actKind) {
      case ACT_STEAM: oy = 0.004f * env * sinf(clock_ * 70); break;
      case ACT_SHAKE:
        oy = 0.12f * env + 0.04f * env * sinf(clock_ * 34);
        tiltZ = 16 * env * sinf(clock_ * 34);
        tiltX = 9 * env * cosf(clock_ * 27);
        break;
      case ACT_BLEND:
        ox = 0.005f * env * sinf(clock_ * 75);
        tiltZ = 2.5f * env * sinf(clock_ * 60);
        break;
      case ACT_POUR: tiltZ = 22 * sinf(PI * clampf(ph / 0.35f, 0, 1)); break;  // 비우는 동안만 기울인다
      case ACT_FIZZ: ox = 0.004f * env * sinf(clock_ * 55); break;
      case ACT_ETC:
        ox = 0.02f * env * sinf(clock_ * 42);
        tiltZ = 10 * env * sinf(clock_ * 42);
        break;
      default: break;
    }
    if (flyT >= 0) {
      const float t = flyT * flyT * (3 - 2 * flyT);
      makeCup.setPosition({CUP_X + (flyX - CUP_X) * t, COUNTER_Y + sinf(t * PI) * 0.45f, CUP_Z + (SERVE_Z - CUP_Z) * t});
      makeCup.setRotation({0, t * 360, 0});
    } else {
      makeCup.setPosition({CUP_X + ox, COUNTER_Y + 0.015f * sinf(clock_ * 3) + oy, CUP_Z});
      makeCup.setRotation({tiltX, clock_ * 25, tiltZ});
    }
    makeCup.setScale({cupScale, cupScale, cupScale});
    cupBodyE.setVisible(paper);
    glassE.setVisible(!paper);
    makeBand.setVisible(false);
    makeLid.setVisible(false);  // 뚜껑은 덮지 않는다: 담은 것이 끝까지 보인다
  }
  fillUpdate(dt, cupOn && !paper);
}

// ---------------------------------------------------------------- 2D
// 화면은 두 가지로 짠다. 가로(portrait == false): 아래에 넓은 패널, 왼쪽에 주문서. 세로(폰을 세워 든 것): 아래 절반 남짓이
// 패널이고 주문서는 그 위의 한 줄이다. 어느 쪽이든 길이는 디자인 px(W × H)이고 update()가 화면에 맞춰 늘이고 줄인다.

/// 불이 꺼진 매장: 유령 우사기 둘레만 밝게 남기고 화면을 어둡게 덮는다. HUD와 패널보다 먼저 그린다.
void drawDark() {
  if (dark <= 0.01f) return;
  char edge[40];
  snprintf(edge, sizeof(edge), "rgba(6,7,22,%.3f)", 0.92f * dark);
  const float r = H * 0.26f, r0 = r * 0.45f;
  // 만들고 있는 컵도 보여야 한다. 컵 자리의 어둠이 CUP_DIM을 넘지 않을 만큼만 유령의 빛을 넓힌다 (한 번에 칠하므로 이음매가 없다)
  const float CUP_DIM = 0.45f;
  float want = r * 1.7f, cx = 0, cy = 0;
  if (work.on && project({CUP_X, COUNTER_Y + 0.15f, CUP_Z}, cx, cy)) {
    const float reach = r0 + (hypotf(cx - darkX, cy - darkY) - r0) / CUP_DIM;
    if (reach > want) want = reach;
  }
  static float r1 = 0;
  if (r1 <= 0) r1 = want;
  r1 += (want - r1) * 0.08f;  // 손님을 받거나 음료를 내면 빛이 천천히 넓어졌다 좁아진다
  ui::fillGradient(ui::radialGradient(darkX, darkY, r0, darkX, darkY, r1).stop(0, "rgba(6,7,22,0)").stop(1, edge));
  ui::fillRect(0, 0, W, H);
}

/// 불이 꺼질 때 바리스타 머리 위에 튀어나오는 "!!!". 세로 화면에서는 바리스타가 패널에 가려지므로 패널 바로 위에 그린다.
void drawShock(float dt) {
  if (shockT <= 0) return;
  shockT -= dt;
  const float age = SHOCK_TIME - shockT;
  const float pop = age < 0.18f ? age / 0.18f : 1.0f;                                  // 톡 튀어나온다
  const float size = (portrait ? 64.0f : 96.0f) * (0.4f + 0.6f * pop) * (1 + 0.25f * (1 - pop));
  float sx = W / 2, sy = H * 0.3f;
  project({USAGI_X, 2.1f, USAGI_Z}, sx, sy);
  if (sy > panelTop - size) sy = panelTop - size;
  if (sy < size) sy = size;
  sx = clampf(sx + sinf(age * 60) * 5 * clampf(1 - age / 0.6f, 0, 1), 90, W - 90);       // 잠깐 부르르 떤다
  ui::alpha(clampf(shockT / 0.3f, 0, 1));
  ui::shadow("rgba(0,0,0,.8)", 12);
  text("!!!", sx, sy, 900, int(size), "#ffe14d", ui::Align::Center);
  ui::noShadow();
  ui::alpha(1);
}

void drawBubble(const Cust& c, bool active) {
  float sx, sy;
  if (!project({c.x, 1.9f, c.z}, sx, sy)) return;
  const float ratio = practice ? 1.0f : clampf(c.patience / c.maxPatience, 0, 1);
  const bool hurry = ratio < 0.25f;
  const float w = portrait ? 150.0f : 190.0f, h = portrait ? 88.0f : 92.0f;
  // 좁은 화면에서는 말풍선이 화면 밖으로 나가지 않게 안으로 민다 (꼬리는 손님을 가리킨다)
  // 컵을 가까이서 보는 동안에는 손님 머리가 화면 위로 나가므로, 주문이 계속 보이게 위쪽 표시 아래에 붙여 둔다
  const float top = portrait ? 124.0f : 100.0f;
  float y = sy - h - 14 + (hurry ? 3 * sinf(clock_ * 14) : 0.0f);
  if (y < top) y = top;
  const float x = clampf(sx - w / 2, 6, W - w - 6);
  sx = clampf(sx, x + 22, x + w - 22);

  ui::shadow("rgba(0,0,0,.35)", 12);
  rrect(x, y, w, h, 16, hurry ? "#ffe3dc" : "#fffaf2");
  ui::noShadow();
  ui::fillColor(hurry ? "#ffe3dc" : "#fffaf2");
  ui::beginPath();
  ui::moveTo(sx - 10, y + h - 1);
  ui::lineTo(sx + 10, y + h - 1);
  ui::lineTo(sx, y + h + 12);
  ui::closePath();
  ui::fill();
  if (active) outline(x + 2, y + 2, w - 4, h - 4, 14, "#e2703a", 4);

  const int fs = portrait ? 14 : 16;
  sx = x + w / 2;
  const int lines = paragraph(c.d->name, sx, y + 22, w - 20, float(fs + 3), 800, fs, "#3a2a22", ui::Align::Center, 2);
  const float by = y + (lines > 1 ? 60.0f : 50.0f);
  char b[48];
  const char* size = sizeName(*c.d, c.size);
  snprintf(b, sizeof(b), "%s%s%s", c.d->iced ? "ICED" : "HOT", size[0] ? " · " : "", size);
  text(b, sx, by, 700, portrait ? 13 : 14, c.d->iced ? "#2f7fd0" : "#d0552f", ui::Align::Center);
  rrect(x + 14, y + h - 14, w - 28, 6, 3, "rgba(60,40,30,.15)");
  if (ratio > 0.02f)
    rrect(x + 14, y + h - 14, (w - 28) * ratio, 6, 3, hurry ? "#e2553a" : (ratio < 0.55f ? "#e2a03a" : "#4fae6b"));
}

/// 위쪽의 어두운 알약 버튼. 눌렸으면 true.
bool pillButton(float x, float y, float w, float h, const char* label, int size) {
  const bool hover = inside(x, y, w, h);
  rrect(x, y, w, h, h / 2, hover ? "#9b6a52" : "rgba(38,28,24,.88)");
  text(label, x + w / 2, y + h / 2 + 1, 700, size, "#ffffff", ui::Align::Center);
  if (!(hover && clicked)) return false;
  clicked = false;
  return true;
}

/// 남은 기회 하나. 글꼴의 ♥가 세로로 길쭉해서 옆으로 조금 늘여 그린다.
void heart(float cx, float cy, int size, bool on) {
  ui::save();
  ui::translate(cx, cy);
  ui::scale(1.3f, 1);
  text("♥", 0, 0, 700, size, on ? "#ff6b6b" : "rgba(255,255,255,.2)", ui::Align::Center);
  ui::restore();
}

void drawHud() {
  const char* dark = "rgba(38,28,24,.88)";
  if (study) {
    if (portrait) {
      rrect(12, 12, 150, 50, 25, dark);
      text("학습 모드", 87, 38, 800, 20, "#ffd9a0", ui::Align::Center);
    } else {
      rrect(24, 20, 220, 68, 34, dark);
      text("학습 모드", 134, 55, 800, 28, "#ffd9a0", ui::Align::Center);
    }
    const bool back = portrait ? pillButton(W - 12 - 124, 12, 124, 50, "메뉴판으로", 17) : pillButton(W - 24 - 150, 26, 150, 56, "메뉴판으로", 21);
    if (back) {
      work.on = false;
      studyMsg[0] = 0;
      state = MENU;
    }
    return;
  }

  if (portrait) {
    // 첫 줄: 번 돈, 마감. 둘째 줄: 남은 기회 (연습 모드에서는 그 표시)
    rrect(12, 12, 220, 50, 25, dark);
    text(won(score).c_str(), 32, 38, 800, 24, "#ffffff");
    if (combo >= 2) {
      char cb[32];
      snprintf(cb, sizeof(cb), "%d콤보", combo);
      text(cb, 220, 38, 800, 15, "#a8f0c0", ui::Align::Right);
    }
    if (pillButton(W - 12 - 104, 12, 104, 50, "마감하기", 17)) endGame();
    if (!practice) {
      const float hw = 34.0f * MAX_HEARTS + 24;
      rrect(12, 70, hw, 36, 18, dark);
      for (int i = 0; i < MAX_HEARTS; i++) heart(12 + 29 + float(i) * 34, 89, 18, i < hearts);
    } else {
      rrect(12, 70, 110, 36, 18, dark);
      text("연습 모드", 67, 89, 700, 15, "#ffd9a0", ui::Align::Center);
    }
    return;
  }

  // 왼쪽 위: 번 돈
  rrect(24, 20, 340, 68, 34, dark);
  text(won(score).c_str(), 54, 55, 800, 34, "#ffffff");
  if (combo >= 2) {
    char cb[32];
    snprintf(cb, sizeof(cb), "%d 콤보", combo);
    text(cb, 340, 55, 800, 22, "#a8f0c0", ui::Align::Right);
  }
  // 오른쪽 위: 남은 기회 (연습 모드에서는 그 표시), 마감
  float right = W - 24;
  if (pillButton(right - 124, 28, 124, 52, "마감하기", 20)) endGame();
  right -= 124 + 12;
  if (!practice) {
    const float hw = 52.0f * MAX_HEARTS + 36;
    rrect(right - hw, 28, hw, 52, 26, dark);
    for (int i = 0; i < MAX_HEARTS; i++) heart(right - hw + 44 + float(i) * 52, 55, 28, i < hearts);
  } else {
    rrect(right - 150, 28, 150, 52, 26, dark);
    text("연습 모드", right - 75, 55, 700, 20, "#ffd9a0", ui::Align::Center);
  }
}

/// 왼쪽의 주문서 (가로 화면).
void drawTicket(float x, float y, float w, float h) {
  const Work& wk = work;
  rrect(x, y, w, h, 22, "#fffaf2");
  text("주문서", x + 24, y + 30, 700, 17, "#a08b7c");
  char b[64];
  snprintf(b, sizeof(b), "실수 %d", wk.mistakes);
  text(b, x + w - 24, y + 30, 700, 17, wk.mistakes ? "#e2553a" : "#a08b7c", ui::Align::Right);

  const int lines = paragraph(wk.d->name, x + 24, y + 72, w - 48, 34, 800, 28, "#3a2a22", ui::Align::Left, 2);
  const float by = y + 72 + 34.0f * float(lines) + 4;
  const char* temp = wk.d->iced ? "ICED" : "HOT";
  ui::font(font(800, 17));
  const float tw = ui::textWidth(temp) + 24;
  rrect(x + 24, by - 15, tw, 30, 15, wk.d->iced ? "#2f7fd0" : "#d0552f");
  text(temp, x + 24 + tw / 2, by + 1, 800, 17, "#ffffff", ui::Align::Center);
  text(sizeName(*wk.d, wk.size), x + 24 + tw + 12, by + 1, 800, 22, "#3a2a22");

  // 지금 어느 단계인가
  const float sy = y + h - 128, rowH = 27;
  int row = 0;
  for (int i = 0; i < 4; i++) {
    if ((i == ST_QTY && nextQty(*wk.d, 0) < 0) || (i == ST_NOTE && nextNote(*wk.d, 0) < 0)) continue;
    const bool skip = false;
    const bool done = wk.stage > i, now = wk.stage == i;
    const float ry = sy + rowH * float(row++);
    circle(x + 36, ry, 10, done ? "#4fae6b" : (now ? "#e2703a" : "#e6d8c6"));
    if (done) text("✓", x + 36, ry + 1, 800, 13, "#ffffff", ui::Align::Center);
    snprintf(b, sizeof(b), "%d", row);
    if (!done) text(b, x + 36, ry + 1, 800, 12, now ? "#ffffff" : "#a08b7c", ui::Align::Center);
    text(STAGE_NAME[i], x + 56, ry + 1, now ? 800 : 600, 18, skip ? "#cdbfae" : (now ? "#e2703a" : (done ? "#4f4038" : "#a08b7c")));
    if (skip) text("없음", x + w - 24, ry + 1, 600, 15, "#cdbfae", ui::Align::Right);
  }
}

/// 패널 위쪽의 한 줄짜리 주문서 (세로 화면).
void drawTicketStrip(float x, float y, float w, float h) {
  const Work& wk = work;
  rrect(x, y, w, h, 18, "#fffaf2");
  const char* temp = wk.d->iced ? "ICED" : "HOT";
  ui::font(font(800, 14));
  const float tw = ui::textWidth(temp) + 20;
  rrect(x + w - 14 - tw, y + 12, tw, 26, 13, wk.d->iced ? "#2f7fd0" : "#d0552f");
  text(temp, x + w - 14 - tw / 2, y + 26, 800, 14, "#ffffff", ui::Align::Center);
  text(sizeName(*wk.d, wk.size), x + w - 14, y + 54, 800, 17, "#3a2a22", ui::Align::Right);
  paragraph(wk.d->name, x + 16, y + 26, w - 32 - tw - 30, 25, 800, 20, "#3a2a22", ui::Align::Left, 2);

  char b[32];
  const float cell = (w - 28 - 64) / 4, ry = y + h - 18;
  int col = 0;
  for (int i = 0; i < 4; i++) {
    if ((i == ST_QTY && nextQty(*wk.d, 0) < 0) || (i == ST_NOTE && nextNote(*wk.d, 0) < 0)) continue;
    const bool skip = false;
    const bool done = wk.stage > i, now = wk.stage == i;
    const float cx = x + 22 + cell * float(col++);
    circle(cx, ry, 8, done ? "#4fae6b" : (now ? "#e2703a" : "#e6d8c6"));
    snprintf(b, sizeof(b), "%d", col);
    text(done ? "✓" : b, cx, ry + 1, 800, 10, done || now ? "#ffffff" : "#a08b7c", ui::Align::Center);
    text(STAGE_NAME[i], cx + 13, ry + 1, now ? 800 : 600, 13, skip ? "#cdbfae" : (now ? "#e2703a" : (done ? "#4f4038" : "#a08b7c")));
  }
  snprintf(b, sizeof(b), "실수 %d", wk.mistakes);
  text(b, x + w - 14, ry + 1, 700, 13, wk.mistakes ? "#e2553a" : "#a08b7c", ui::Align::Right);
}

/// 넣은 순서를 한 줄로 적는다.
std::string builtSoFar() {
  const Work& w = work;
  std::string s;
  for (int k = 0; k < w.next; k++) {
    if (k) s += " → ";
    s += w.d->steps[k];
  }
  return s;
}

/// 가운데에 한두 줄로 쓰는 글 (버튼 안의 글).
void label(const std::string& s, float cx, float cy, float maxW, int weight, int size, const char* color) {
  std::string lines[2];
  ui::font(font(weight, size));
  const int n = wrap(s, maxW, lines, 2);
  const float lineH = float(size) + 3;
  for (int i = 0; i < n; i++) text(lines[i].c_str(), cx, cy + (float(i) - float(n - 1) / 2) * lineH, weight, size, color, ui::Align::Center);
}

/// 글 길이에 맞춘 버튼을 줄을 바꿔 가며 놓는다. 줄 수를 돌려준다.
int flow(const char* const* lab, int n, float x, float top, float w, float bh, float gap, float padX, int weight, int size, float* bx, float* by, float* bw) {
  ui::font(font(weight, size));
  float cx = x, cy = top;
  int rows = 1;
  for (int i = 0; i < n; i++) {
    bw[i] = ui::textWidth(lab[i]) + padX;
    if (bw[i] > w) bw[i] = w;
    if (cx + bw[i] > x + w && cx > x) {
      cx = x;
      cy += bh + gap;
      rows++;
    }
    bx[i] = cx;
    by[i] = cy;
    cx += bw[i] + gap;
  }
  return rows;
}

/// 제조순서: 위에 분류 탭, 그 아래에 연 탭의 재료. 맞는 재료에 추가 정보가 있으면 재료 대신 그 보기를 놓는다.
void drawBuild(float x, float y, float w, float h) {
  Work& wk = work;
  if (wk.next >= stepCount(*wk.d)) return;
  const StepInfo& cur = wk.step[wk.next];
  if (!portrait) text(wk.prompt.c_str(), x + 190, y + 24, 700, 20, "#ffffff");
  const std::string so = builtSoFar();
  const int ss = portrait ? 14 : 17;
  if (so.empty())
    paragraph(portrait ? "분류를 고르고 재료를 순서대로 누르세요. 선·수량·ml도 이어서 물어요" : "분류를 고른 뒤 첫 재료부터 차례로 누르세요. 기준선 · 수량 · ml가 있는 재료는 누르면 이어서 물어봐요  (← → 로 분류 이동)", x,
              y + 58, w, float(ss + 5), 600, portrait ? 14 : 18, "rgba(255,255,255,.6)", ui::Align::Left, 2);
  else paragraph(so, x, y + 58, w, float(ss + 5), 700, ss, "#a8f0c0", ui::Align::Left, 2);

  const bool hint = wk.wrongHere >= 2, picking = wk.pick >= 0;
  int target = -1;  // 지금 넣을 재료
  for (int i = 0; i < wk.nitem; i++)
    if (wk.item[i] == cur.base) target = i;

  const char* lab[MAXITEM];
  float bx[MAXITEM], by[MAXITEM], bw[MAXITEM];

  // 분류 탭
  const int tsize = portrait ? 14 : 18;
  const float th = portrait ? 32.0f : 42.0f, tgap = portrait ? 6.0f : 8.0f;
  float top = y + (portrait ? 100.0f : 104.0f);
  const int trows = flow(GROUP_NAME, NGROUP, x, top, w, th, tgap, portrait ? 22.0f : 34.0f, 800, tsize, bx, by, bw);
  for (int g = 0; g < NGROUP; g++) {
    const bool on = g == wk.tab, hover = !picking && inside(bx[g], by[g], bw[g], th);
    if (picking && !on) ui::alpha(0.4f);
    rrect(bx[g], by[g], bw[g], th, th / 2, on ? "#e2703a" : (hover ? "rgba(255,255,255,.3)" : "rgba(255,255,255,.14)"));
    if (hint && !picking && !on && target >= 0 && wk.itemGroup[target] == g) outline(bx[g] + 1, by[g] + 1, bw[g] - 2, th - 2, th / 2 - 1, "#4fae6b", 3);
    text(GROUP_NAME[g], bx[g] + bw[g] / 2, by[g] + th / 2 + 1, 800, tsize, "#ffffff", ui::Align::Center);
    ui::alpha(1);
    if (hover && clicked) wk.tab = g;
  }
  top += float(trows) * (th + tgap) + (portrait ? 4.0f : 10.0f);

  // 보기: 추가 정보를 고르는 중이면 그 보기, 아니면 연 탭의 재료
  int ids[MAXITEM], n = 0;
  if (picking) {
    const Sub& q = cur.sub[wk.subIdx];
    char b[320];
    const std::string head = q.plain ? q.title : "「" + cur.base + "」 " + q.title;
    if (cur.nsub > 1) snprintf(b, sizeof(b), "%s  (%d/%d)", head.c_str(), wk.subIdx + 1, cur.nsub);
    else snprintf(b, sizeof(b), "%s", head.c_str());
    const float lineH = portrait ? 21.0f : 27.0f;
    const int lines = paragraph(b, x, top + lineH / 2, w, lineH, 800, portrait ? 16 : 21, "#ffd9a0", ui::Align::Left, 2);
    top += lineH * float(lines) + (portrait ? 8.0f : 12.0f);
    for (int i = 0; i < q.n; i++) {
      ids[n] = i;
      lab[n++] = q.opt[i].c_str();
    }
  } else {
    for (int i = 0; i < wk.nitem; i++) {
      if (wk.itemGroup[i] != wk.tab) continue;
      ids[n] = i;
      lab[n++] = wk.item[i].c_str();
    }
  }

  int size = 21;
  float bh = 54, gap = 10;
  if (portrait) {
    // 두 칸짜리 격자. 남은 높이에 맞춰 버튼 높이를 정한다
    const int rows = (n + 1) / 2 > 0 ? (n + 1) / 2 : 1;
    gap = 8;
    bh = clampf((y + h - top - gap * float(rows - 1)) / float(rows), 30, 56);
    size = bh < 46 ? 14 : 16;
    for (int i = 0; i < n; i++) {
      bw[i] = (w - gap) / 2;
      bx[i] = x + float(i % 2) * (bw[i] + gap);
      by[i] = top + float(i / 2) * (bh + gap);
    }
  } else if (flow(lab, n, x, top, w, bh, gap, picking ? 56.0f : 40.0f, 700, size, bx, by, bw) > (picking ? 1 : 2)) {
    // 자리가 모자라면 작게 그린다
    size = 17;
    bh = 42;
    gap = 8;
    flow(lab, n, x, top, w, bh, gap, 28, 700, size, bx, by, bw);
  }
  for (int k = 0; k < n; k++) {
    const int i = ids[k];
    const bool used = !picking && itemState(i) == 1, bad = (picking ? wk.subFlash[i] : wk.itemFlash[i]) > 0;
    const bool right = picking ? i == cur.sub[wk.subIdx].answer : i == target;
    const bool hover = !used && inside(bx[k], by[k], bw[k], bh);
    const float oy = hover ? -3.0f : 0.0f;
    const float shake = bad ? 5.0f * sinf((picking ? wk.subFlash[i] : wk.itemFlash[i]) * 50) : 0.0f;
    rrect(bx[k] + shake, by[k] + oy, bw[k], bh, 14, used ? "rgba(255,255,255,.1)" : (bad ? "#e2553a" : (hover ? "#ffd9a0" : "#fff8ee")));
    if (!used && hint && right) outline(bx[k] + 2, by[k] + oy + 2, bw[k] - 4, bh - 4, 12, "#4fae6b", 4);
    label(lab[k], bx[k] + shake + bw[k] / 2, by[k] + oy + bh / 2 + 1, bw[k] - 14, 700, size, used ? "rgba(255,255,255,.35)" : (bad ? "#ffffff" : "#3a2a22"));
    if (hover && clicked) {
      clicked = false;  // 보기가 바뀌므로 같은 클릭이 새 보기까지 누르지 않게 한다
      if (picking) chooseSub(i);
      else chooseItem(i);
      return;
    }
  }
  if (!n) text("이 분류에는 고를 재료가 없어요", x, top + 24, 600, portrait ? 15 : 19, "rgba(255,255,255,.5)");
}

void drawQuestion(float x, float y, float w, float h) {
  Work& wk = work;
  const Drink& d = *wk.d;
  char b[96];

  // 단계 이름
  // 수량 단계가 없는 음료는 유의사항이 3번이다. 제조순서에서 물은 수량과 유의사항은 세지 않는다
  const int no = wk.stage + 1 - (wk.stage > ST_QTY && nextQty(d, 0) < 0 ? 1 : 0);
  int qtyLeft = 0, qtyAt = 0, noteLeft = 0, noteAt = 0;
  for (int j = 0; j < qtyCount(d); j++) {
    if (wk.qtyAsked[j]) continue;
    qtyLeft++;
    if (j <= wk.idx) qtyAt++;
  }
  for (int j = 0; j < noteCount(d); j++) {
    if (wk.noteAsked[j]) continue;
    noteLeft++;
    if (j <= wk.idx) noteAt++;
  }
  if (wk.stage == ST_QTY && qtyLeft > 1) snprintf(b, sizeof(b), "%d. %s  %d/%d", no, STAGE_NAME[wk.stage], qtyAt, qtyLeft);
  else if (wk.stage == ST_NOTE && noteLeft > 1) snprintf(b, sizeof(b), "%d. %s O/X  %d/%d", no, STAGE_NAME[wk.stage], noteAt, noteLeft);
  else if (wk.stage == ST_NOTE) snprintf(b, sizeof(b), "%d. %s O/X", no, STAGE_NAME[wk.stage]);
  else if (wk.stage == ST_BUILD) snprintf(b, sizeof(b), "%d. %s  %d/%d", no, STAGE_NAME[wk.stage], wk.next, stepCount(d));
  else snprintf(b, sizeof(b), "%d. %s", no, STAGE_NAME[wk.stage]);
  text(b, x, y + 24, 800, portrait ? 18 : 20, "#ffb37a");
  if (!study && wk.mistakes) {  // 주문서가 없는 모드에서는 실수한 횟수를 여기에 적는다
    char mb[32];
    snprintf(mb, sizeof(mb), "실수 %d", wk.mistakes);
    text(mb, x + w, y + 24, 700, portrait ? 14 : 17, "#ff9a8a", ui::Align::Right);
  }

  // 답을 고른 뒤: 결과와 설명
  if (wk.fb > 0) {
    const char* color = wk.fbOk ? "#2f8f5b" : "#c8432f";
    const float pad = portrait ? 20.0f : 32.0f, lineH = portrait ? 29.0f : 36.0f;
    const int fs = portrait ? 21 : 26;
    rrect(x, y + 52, w, h - 62, 22, color);
    text(wk.fbOk ? "정답!" : "땡! 다시 기억해 두세요", x + pad, y + 100, 900, portrait ? 26 : 34, "#ffffff");
    const int n = paragraph(wk.fbText, x + pad, y + 152, w - pad * 2, lineH, 700, fs, "#ffffff", ui::Align::Left, portrait ? 6 : 3);
    if (wk.stage == ST_NOTE && !wk.noteTruth)
      text("(문제의 설명은 틀린 설명이었어요)", x + pad, y + 152 + lineH * float(n) + 4, 600, portrait ? 15 : 19, "rgba(255,255,255,.75)");
    if (!wk.fbOk || wk.fb > 1.2f)
      text(portrait ? "누르면 넘어가요" : "클릭 · Space로 넘기기", x + w - pad, y + h - 34, 600, portrait ? 15 : 17, "rgba(255,255,255,.7)", ui::Align::Right);
    return;
  }

  if (wk.stage == ST_BUILD) {
    drawBuild(x, y, w, h);
    return;
  }

  if (wk.stage == ST_NOTE) {
    const float lineH = portrait ? 32.0f : 40.0f;
    const int n = paragraph(wk.prompt, x, y + 78, w, lineH, 800, portrait ? 23 : 30, "#ffffff", ui::Align::Left, portrait ? 6 : 3);
    const float by = y + 78 + lineH * float(n) + 6;
    float bh = y + h - by - 8;
    if (bh > 110) bh = 110;
    const float bw = w / 2 - 10 > 300 ? 300 : w / 2 - 10;
    const char* colors[2] = {"#3f8fe0", "#e2553a"};
    for (int i = 0; i < 2; i++) {
      const float bx = x + float(i) * (bw + 20);
      const bool hover = inside(bx, by, bw, bh);
      const float oy = hover ? -4.0f : 0.0f;
      ui::shadow("rgba(0,0,0,.35)", 12);
      rrect(bx, by + oy, bw, bh, 22, colors[i]);
      ui::noShadow();
      text(i == 0 ? "O" : "X", bx + bw / 2, by + oy + bh / 2 + 2, 900, bh < 80 ? 44 : 64, "#ffffff", ui::Align::Center);
      if (!portrait) text(i == 0 ? "맞다 (O키)" : "틀리다 (X키)", bx + bw - 18, by + oy + bh - 20, 600, 15, "rgba(255,255,255,.8)", ui::Align::Right);
      if (hover && clicked) choose(i);
    }
    return;
  }

  // 마킹, 수량: 네 개 가운데 하나. 세로 화면에서는 2 × 2로 놓는다
  const int np = paragraph(wk.prompt, x, y + (portrait ? 74.0f : 80.0f), w, portrait ? 32.0f : 40.0f, 800, portrait ? 23 : 30, "#ffffff", ui::Align::Left, portrait ? 3 : 2);
  const int cols = portrait ? 2 : 4;
  const float gap = portrait ? 12.0f : 16.0f;
  float bw = (w - gap * float(cols - 1)) / float(cols);
  if (!portrait && bw > 250) bw = 250;
  const float top = portrait ? y + 74 + 32.0f * float(np) + 4 : y + 150;
  float bh = portrait ? (y + h - top - gap) / 2 : 120.0f;
  if (bh > 120) bh = 120;
  for (int i = 0; i < wk.nopt; i++) {
    const float bx = x + float(i % cols) * (bw + gap), by = top + float(i / cols) * (bh + gap);
    const bool hover = inside(bx, by, bw, bh);
    const float oy = hover ? -4.0f : 0.0f;
    ui::shadow("rgba(0,0,0,.3)", 12);
    rrect(bx, by + oy, bw, bh, 22, hover ? "#ffd9a0" : "#fff8ee");
    ui::noShadow();
    snprintf(b, sizeof(b), "%d", i + 1);
    if (!portrait) text(b, bx + 18, by + oy + 22, 700, 16, "#a08b7c");
    const int big = portrait ? 32 : 40;
    ui::font(font(900, big));
    const int size = ui::textWidth(wk.opt[i].c_str()) > bw - 36 ? big * 2 / 3 : big;
    text(wk.opt[i].c_str(), bx + bw / 2, by + oy + bh / 2 + 4, 900, size, "#3a2a22", ui::Align::Center);
    if (hover && clicked) choose(i);
  }
}

void drawPanel() {
  bool coming = false;
  for (int i = 0; i < NCUST; i++) coming = coming || (cust[i].active && cust[i].st == 0);
  const char* idle = flyT >= 0 ? "주문하신 음료 나왔습니다!" : (coming ? "손님이 오고 있어요…" : "손님을 기다리는 중…");

  if (portrait) {
    // 주문은 손님의 말풍선에 나온다. 손님이 없는 학습 모드에서만 주문서를 위에 둔다
    const float ph = clampf(H * 0.56f, 500, 640) - (study ? 0.0f : 108.0f), px = 10, py = H - ph - 10, pw = W - 20;
    panelTop = py;
    rrect(px, py, pw, ph, 24, "rgba(38,28,24,.93)");
    if (!work.on) {
      text(idle, W / 2, py + ph / 2, 700, 22, "rgba(255,255,255,.75)", ui::Align::Center);
      return;
    }
    if (!study) {
      drawQuestion(px + 16, py + 10, pw - 32, ph - 22);
      return;
    }
    drawTicketStrip(px + 10, py + 10, pw - 20, 106);
    drawQuestion(px + 16, py + 118, pw - 32, ph - 130);
    return;
  }

  const float ph = 350, px = 20, py = H - ph - 16, pw = W - 40;
  panelTop = py;
  rrect(px, py, pw, ph, 30, "rgba(38,28,24,.93)");
  if (!work.on) {
    text(idle, W / 2, py + ph / 2, 700, 30, "rgba(255,255,255,.75)", ui::Align::Center);
    return;
  }
  if (!study) {
    drawQuestion(px + 28, py + 14, pw - 56, ph - 28);
    return;
  }
  const float tw = 350;
  drawTicket(px + 18, py + 18, tw, ph - 36);
  drawQuestion(px + 18 + tw + 28, py + 14, pw - tw - 18 - 28 - 28, ph - 28);
}

void drawPopups(float dt) {
  for (int i = 0; i < 8; i++) {
    Popup& p = popups[i];
    if (p.t <= 0) continue;
    p.t -= dt;
    p.y -= dt * 50;
    ui::alpha(clampf(p.t / 0.4f, 0, 1));
    ui::shadow("rgba(0,0,0,.7)", 8);
    text(p.text, clampf(p.x, 90, W - 90), p.y, 800, portrait ? 22 : 30, p.color, ui::Align::Center);
    ui::noShadow();
    ui::alpha(1);
  }
  if (toastT > 0) {
    toastT -= dt;
    ui::alpha(clampf(toastT / 0.3f, 0, 1));
    const int fs = portrait ? 17 : 24;
    ui::font(font(700, fs));
    const float hh = portrait ? 42.0f : 56.0f, w = ui::textWidth(toast) + hh, y = panelTop - hh / 2 - 14;
    rrect(W / 2 - w / 2, y - hh / 2, w, hh, hh / 2, "rgba(200,60,40,.94)");
    text(toast, W / 2, y + 1, 700, fs, "#ffffff", ui::Align::Center);
    ui::alpha(1);
  }
}

void card(float w, float h, float& x, float& y) {
  ui::fillColor("rgba(30,20,15,.55)");
  ui::fillRect(0, 0, W, H);
  x = (W - w) / 2;
  y = (H - h) / 2;
  ui::shadow("rgba(0,0,0,.45)", 40);
  rrect(x, y, w, h, portrait ? 28.0f : 36.0f, "#fffaf2");
  ui::noShadow();
}

/// 학습 모드의 메뉴판: 레시피 표의 묶음마다 탭 하나, 음료는 표에 적힌 순서대로다. 한 화면에 다 못 놓으면 쪽을 나눈다.
void drawMenu() {
  ui::fillColor("rgba(30,20,15,.6)");
  ui::fillRect(0, 0, W, H);
  const float m = portrait ? 10.0f : 40.0f, pad = portrait ? 16.0f : 44.0f;
  const float x = m, y = portrait ? 10.0f : 36.0f, w = W - m * 2, h = H - y * 2;
  ui::shadow("rgba(0,0,0,.45)", 40);
  rrect(x, y, w, h, portrait ? 26.0f : 36.0f, "#fffaf2");
  ui::noShadow();
  text("학습 모드", x + pad, y + (portrait ? 40.0f : 56.0f), 900, portrait ? 28 : 42, "#3a2a22");
  if (!portrait) text("메뉴를 누르면 마킹 → 제조순서 → 유의사항을 차례로 풀어요", x + 250, y + 60, 600, 19, "#75665e");
  const bool home = portrait ? button(x + w - pad - 112, y + 18, 112, 44, "처음으로", "#9b6a52", 17) : button(x + w - pad - 170, y + 28, 170, 56, "처음으로", "#9b6a52", 22);
  if (home) {
    study = false;
    state = TITLE;
    return;
  }

  // 탭 (좁으면 줄을 바꾼다)
  const int tabFont = portrait ? 15 : 19;
  const float th = portrait ? 38.0f : 46.0f;
  float tx = x + pad, ty = y + (portrait ? 76.0f : 104.0f);
  for (int c = 0; c < NCAT; c++) {
    ui::font(font(800, tabFont));
    const float tw = ui::textWidth(CAT_NAME[c]) + (portrait ? 26.0f : 40.0f);
    if (tx + tw > x + w - pad && tx > x + pad) {
      tx = x + pad;
      ty += th + 8;
    }
    const bool hover = inside(tx, ty, tw, th), on = c == studyTab;
    rrect(tx, ty, tw, th, th / 2, on ? "#e2703a" : (hover ? "#f3dcc0" : "#efe4d4"));
    text(CAT_NAME[c], tx + tw / 2, ty + th / 2 + 1, 800, tabFont, on ? "#ffffff" : "#4f4038", ui::Align::Center);
    if (hover && clicked && !on) {
      studyTab = c;
      menuPage = 0;
    }
    tx += tw + (portrait ? 8.0f : 10.0f);
  }

  // 음료 격자
  const int cols = portrait ? 2 : 4;
  const float gap = portrait ? 8.0f : 12.0f, bh = portrait ? 56.0f : 60.0f, top = ty + th + (portrait ? 14.0f : 24.0f);
  const float footer = portrait ? 132.0f : 140.0f;
  const float bw = (w - pad * 2 - gap * float(cols - 1)) / float(cols);
  int rows = int((y + h - footer - top + gap) / (bh + gap));
  if (rows < 1) rows = 1;
  int count = 0;
  for (int i = 0; i < NDRINK; i++) count += DRINKS[i].cat == studyTab;
  const int perPage = rows * cols, pages = (count + perPage - 1) / perPage;
  if (menuPage >= pages) menuPage = pages - 1;
  if (menuPage < 0) menuPage = 0;

  int k = -1;
  for (int i = 0; i < NDRINK && i < MAXDRINK; i++) {
    const Drink& d = DRINKS[i];
    if (d.cat != studyTab) continue;
    k++;
    const int slot = k - menuPage * perPage;
    if (slot < 0 || slot >= perPage) continue;
    const float bx = x + pad + float(slot % cols) * (bw + gap), by = top + float(slot / cols) * (bh + gap);
    const bool hover = inside(bx, by, bw, bh);
    const float oy = hover ? -2.0f : 0.0f;
    rrect(bx, by + oy, bw, bh, 16, hover ? "#ffe6c2" : "#ffffff");
    outline(bx, by + oy, bw, bh, 16, hover ? "#e2703a" : "#e6d8c6", 2);
    circle(bx + (portrait ? 15.0f : 22.0f), by + oy + bh / 2, portrait ? 5.0f : 7.0f, d.iced ? "#2f7fd0" : "#d0552f");
    const float nx = bx + (portrait ? 27.0f : 40.0f), nw = bw - (portrait ? 27.0f : 40.0f) - (studyResult[i] ? 34.0f : 12.0f);
    std::string lines[2];
    int size = portrait ? 15 : 19;
    ui::font(font(700, size));
    int n = wrap(d.name, nw, lines, 2);
    if (!portrait && n > 1) {
      size = 15;
      ui::font(font(700, size));
      n = wrap(d.name, nw, lines, 2);
    }
    for (int l = 0; l < n; l++) text(lines[l].c_str(), nx, by + oy + bh / 2 + 1 + (float(l) - float(n - 1) / 2) * float(size + 3), 700, size, "#3a2a22");
    if (studyResult[i])
      text(studyResult[i] == 1 ? "✓" : "△", bx + bw - 18, by + oy + bh / 2 + 1, 900, portrait ? 18 : 22, studyResult[i] == 1 ? "#4fae6b" : "#e2a03a", ui::Align::Center);
    if (hover && clicked) {
      clicked = false;
      startStudy(i);
      return;
    }
  }

  // 쪽 넘기기
  if (pages > 1) {
    const float py = y + h - footer + 8, pbw = 64, pbh = 42;
    char b[32];
    snprintf(b, sizeof(b), "%d / %d", menuPage + 1, pages);
    text(b, W / 2, py + pbh / 2 + 1, 800, 18, "#4f4038", ui::Align::Center);
    if (menuPage > 0 && button(W / 2 - 60 - pbw, py, pbw, pbh, "◀", "#9b6a52", 20)) menuPage--;
    else if (menuPage < pages - 1 && button(W / 2 + 60, py, pbw, pbh, "▶", "#9b6a52", 20)) menuPage++;
  }
  if (studyMsg[0]) paragraph(studyMsg, W / 2, y + h - (portrait ? 64.0f : 62.0f), w - pad * 2, 20, 800, portrait ? 15 : 22, "#2f8f5b", ui::Align::Center, 2);
  text(portrait ? "● HOT  ● ICED  ✓ 완벽  △ 실수" : "● HOT   ● ICED   ✓ 실수 없이 완성   △ 실수하고 완성", W / 2, y + h - 20, 600, portrait ? 12 : 16, "#a08b7c", ui::Align::Center);
}

void drawTitle() {
  float x, y;
  char b[96];
  snprintf(b, sizeof(b), "수록 메뉴 %d종 (RECIPES.md 기준)", NDRINK);
  const int NGUIDE = 5;
  const char* guide[NGUIDE] = {
      "손님의 주문으로 음료를 만들어요",
      "(1) 마킹 (2) 제조순서 (재료, 선, 수량, ml) (3) 유의사항 퀴즈",
      "틀리면 정답을 알려줘요",
      "손님이 떠나면 하트를 잃어요",
      "실수 없이 맞힌 메뉴는 다시 안 나와요",
  };
  char num[8];
  if (portrait) {
    const float w = W - 24, h = clampf(H - 24, 560, 700);
    card(w, h, x, y);
    fitText("비바 바리스타", W / 2, y + 62, w - 40, 900, 44, "#3a2a22", ui::Align::Center);
    fitText("레시피를 외워서 음료를 완성하자!", W / 2, y + 106, w - 40, 600, 17, "#e2703a", ui::Align::Center);
    float cy = y + 150;
    for (int i = 0; i < NGUIDE; i++) {
      snprintf(num, sizeof(num), "%d.", i + 1);
      text(num, x + 24, cy, 800, 16, "#e2703a");
      cy += 22.0f * float(paragraph(guide[i], x + 48, cy, w - 76, 22, 600, 16, "#4f4038", ui::Align::Left, 3)) + 10;
    }
    const float bw = w - 72, bh = 58, bx = x + 36, by = y + h - 3 * (bh + 10) - 58;
    if (button(bx, by, bw, bh, "영업 시작", "#e2703a", 24)) newGame(false);
    else if (button(bx, by + bh + 10, bw, bh, "학습 모드 — 메뉴 골라 풀기", "#3f8fe0", 21)) openStudy();
    else if (button(bx, by + (bh + 10) * 2, bw, bh, "연습 모드 — 시간 제한 없음", "#4fae6b", 21)) newGame(true);
    text(b, W / 2, y + h - 28, 600, 14, "#a08b7c", ui::Align::Center);
    return;
  }
  const float w = 900, h = 700;
  card(w, h, x, y);
  fitText("비바 바리스타", W / 2, y + 96, w - 80, 900, 76, "#3a2a22", ui::Align::Center);
  fitText("레시피를 외워서 음료를 완성하자!", W / 2, y + 164, w - 80, 600, 26, "#e2703a", ui::Align::Center);
  for (int i = 0; i < NGUIDE; i++) {
    snprintf(num, sizeof(num), "%d.", i + 1);
    text(num, x + 90, y + 237 + float(i) * 48, 800, 24, "#e2703a");
    fitText(guide[i], x + 126, y + 237 + float(i) * 48, w - 126 - 60, 600, 24, "#4f4038");
  }
  const float bw3 = 260, gap3 = 16, bx3 = W / 2 - (bw3 * 3 + gap3 * 2) / 2;
  if (button(bx3, y + h - 196, bw3, 76, "영업 시작", "#e2703a", 30) || keyHit[K_ENTER]) newGame(false);
  else if (button(bx3 + bw3 + gap3, y + h - 196, bw3, 76, "학습 모드", "#3f8fe0", 30)) openStudy();
  else if (button(bx3 + (bw3 + gap3) * 2, y + h - 196, bw3, 76, "연습 모드", "#4fae6b", 30)) newGame(true);
  fitText("학습 모드: 원하는 메뉴를 골라 풀기  ·  연습 모드: 시간 제한과 ♥ 없이 모든 메뉴", W / 2, y + h - 84, w - 80, 600, 19, "#75665e", ui::Align::Center);
  fitText(b, W / 2, y + h - 50, w - 80, 600, 18, "#a08b7c", ui::Align::Center);
}

float smooth(float t) {
  t = clampf(t, 0, 1);
  return t * t * (3 - 2 * t);
}

/// 시작 인사를 한 프레임 진행한다. 건너뛸 수 없다.
void intro(float dt) {
  if (openT < OPEN_END) {
    openT += dt;
    const float k = clampf(openT / OPEN_END, 0, 1) * OPEN_PUSH;
    introCam.setPosition({introCamPos.x + (USAGI_X - introCamPos.x) * k, introCamPos.y + (USAGI_Y + 0.6f - introCamPos.y) * k,
                          introCamPos.z + (USAGI_Z - introCamPos.z) * k});
    if (openT < OPEN_END) {
      introCam.setActiveCamera();
      return;
    }
    cam.setActiveCamera();
    return;
  }
  introT += dt;
  if (!introHopped && introT >= INTRO_HOP && introT < INTRO_PULL) {
    introHopped = true;
    jumpT = JUMP_TIME;
  }
  // 꾸벅: 0.3초 숙이고, 0.45초 머물고, 0.3초 일어난다 (바라보는 쪽이 -Z라 음수가 앞으로 숙이는 것이다)
  bowDeg = -BOW_DEG * smooth((introT - INTRO_BOW) / 0.3f) * (1 - smooth((introT - INTRO_BOW - 0.75f) / 0.3f));
  if (introT >= INTRO_PULL) bowDeg = 0;
  const float k = smooth((introT - INTRO_PULL) / (INTRO_END - INTRO_PULL));
  camX = CAM_X + (camGoalX() - CAM_X) * k;
  camZ = CAM_Z + (camGoalZ() - CAM_Z) * k;
  camY = INTRO_CAM_Y + (camGoalY() - INTRO_CAM_Y) * k;
  camPitch = INTRO_CAM_PITCH + (camGoalPitch() - INTRO_CAM_PITCH) * k;
  if (introT >= INTRO_END) state = TITLE;
  camRig.setPosition({camX, 0, camZ});
  cam.setPosition({0, camY, 0});
  cam.setRotation({camPitch, 0, 0});
}

/// 인사가 끝난 뒤의 카메라. 화면을 돌리면 그 방향의 자리로 부드럽게 옮겨 간다
void aimCamera(float dt) {
  const float k = clampf(dt * 5, 0, 1);
  camX += (camGoalX() - camX) * k;
  camY += (camGoalY() - camY) * k;
  camZ += (camGoalZ() - camZ) * k;
  camPitch += (camGoalPitch() - camPitch) * k;
  focus += ((closeUp() ? 1.0f : 0.0f) - focus) * clampf(dt * 4, 0, 1);
  camRig.setPosition({camX, 0, camZ});
  cam.setPosition({0, camY, 0});
  cam.setRotation({camPitch, 0, 0});
}

/// 재료를 담는 동안 컵 둘레만 밝게 남기고 가장자리를 어둡게 한다.
void drawFocus() {
  if (focus < 0.01f) return;
  const float cx = W / 2, cy = portrait ? H * 0.22f : (H - 366) / 2, r = W < H ? W : H;
  char edge[40];
  snprintf(edge, sizeof(edge), "rgba(18,10,6,%.2f)", 0.72f * focus);
  ui::fillGradient(ui::radialGradient(cx, cy, r * 0.24f, cx, cy, r * 0.85f).stop(0, "rgba(18,10,6,0)").stop(1, edge));
  ui::fillRect(0, 0, W, H);
}

void drawIntro() {
  // 카메라가 바뀌는 앞뒤로 화면을 어둡게 덮는다
  // 맨 처음에도 어둠에서 밝아진다: 런타임이 시작할 때 엔진이 다른 시점에서 intro 카메라로 미끄러져 오는 것(0.45초)을 가린다
  float dark = openT < OPEN_END ? smooth((openT - OPEN_FADE) / (OPEN_END - OPEN_FADE)) : 1 - smooth(introT / OPEN_IN);
  if (openT < OPEN_END && 1 - smooth(openT / OPEN_START) > dark) dark = 1 - smooth(openT / OPEN_START);
  if (dark > 0) {
    ui::alpha(dark);
    rrect(-2, -2, W + 4, H + 4, 0, "#1c120d");
    ui::alpha(1);
  }
  const float a = clampf((introT - INTRO_HOP) / 0.2f, 0, 1) * clampf((INTRO_PULL + 0.25f - introT) / 0.25f, 0, 1);
  if (a > 0) {
    const float w = portrait ? 300.0f : 420.0f, h = portrait ? 120.0f : 150.0f;
    float sx = 0, sy = 0, x = W / 2 - w / 2, y = H * 0.1f;
    // 가로 화면에서는 얼굴 옆(화면 오른쪽)에 꼬리를 달아 띄우고, 세로 화면에서는 위쪽 가운데에 둔다
    const bool tail = !portrait && project({USAGI_X - 0.62f, 1.3f, USAGI_Z}, sx, sy);
    if (tail) {
      x = clampf(sx + 18, 6, W - w - 6);
      y = sy - h / 2;
    }
    ui::alpha(a);
    ui::shadow("rgba(0,0,0,.35)", 14);
    rrect(x, y, w, h, 26, "#fffaf2");
    ui::noShadow();
    if (tail) {
      ui::fillColor("#fffaf2");
      ui::beginPath();
      ui::moveTo(x + 1, sy - 12);
      ui::lineTo(x + 1, sy + 12);
      ui::lineTo(x - 16, sy);
      ui::closePath();
      ui::fill();
    }
    text("안녕하세요!", x + w / 2, y + h * 0.38f, 900, portrait ? 30 : 42, "#3a2a22", ui::Align::Center);
    text("바리스타 비바예요 ♪", x + w / 2, y + h * 0.72f, 700, portrait ? 19 : 26, "#00704a", ui::Align::Center);
    ui::alpha(1);
  }
}

void drawOver() {
  float x, y;
  char b[128], acc[64];
  snprintf(b, sizeof(b), "%d분 %d초 동안 %d잔을 만들었어요 (완벽한 음료 %d잔)", int(elapsed) / 60, int(elapsed) % 60, served, perfect);
  snprintf(acc, sizeof(acc), "정답률 %d%%  (%d / %d)", asked ? correct * 100 / asked : 0, correct, asked);
  const std::string record = score >= best && score > 0 ? "최고 기록!" : "최고 기록 " + won(best);
  if (portrait) {
    const float w = W - 24, h = 540;
    card(w, h, x, y);
    text(practice ? "연습 끝!" : "영업 종료!", W / 2, y + 62, 900, 40, "#3a2a22", ui::Align::Center);
    paragraph(b, W / 2, y + 116, w - 56, 24, 600, 17, "#75665e", ui::Align::Center, 2);
    text(won(score).c_str(), W / 2, y + 208, 900, 52, "#e2703a", ui::Align::Center);
    text(acc, W / 2, y + 264, 700, 20, "#3a2a22", ui::Align::Center);
    if (!practice) text(record.c_str(), W / 2, y + 298, 700, 17, "#4fae6b", ui::Align::Center);
    const float bw = w - 72, bh = 58, bx = x + 36, by = y + h - 2 * (bh + 10) - 28;
    if (button(bx, by, bw, bh, "다시 영업", "#e2703a", 24)) newGame(false);
    else if (button(bx, by + bh + 10, bw, bh, "처음으로", "#9b6a52", 22)) state = TITLE;
    return;
  }
  const float w = 760, h = 600;
  card(w, h, x, y);
  text(practice ? "연습 끝!" : "영업 종료!", W / 2, y + 88, 900, 58, "#3a2a22", ui::Align::Center);
  text(b, W / 2, y + 162, 600, 24, "#75665e", ui::Align::Center);
  text(won(score).c_str(), W / 2, y + 250, 900, 72, "#e2703a", ui::Align::Center);
  text(acc, W / 2, y + 326, 700, 26, "#3a2a22", ui::Align::Center);
  if (!practice) text(record.c_str(), W / 2, y + 372, 700, 22, "#4fae6b", ui::Align::Center);
  if (button(W / 2 - 350, y + h - 130, 340, 76, "다시 영업", "#e2703a") || keyHit[K_ENTER]) newGame(false);
  else if (button(W / 2 + 10, y + h - 130, 340, 76, "처음으로", "#9b6a52")) state = TITLE;
}

}  // namespace

// ---------------------------------------------------------------- 진입점

void start() {
  player = scene::find("Usagi");
  outfit = scene::find("UsagiOutfit");
  outfitTilt = scene::find("UsagiOutfitTilt");
  camRig = scene::find("CamRig");
  cam = scene::find("MainCamera");
  makeCup = scene::find("MakeCup");
  makeBand = scene::find("MakeCupBand");
  makeLid = scene::find("MakeCupLid");
  cupBodyE = scene::find("MakeCupBody");
  glassE = scene::find("MakeGlass");
  whipE = scene::find("FillWhip");
  stickE = scene::find("FillStick");
  bananaE = scene::find("FillBanana");
  for (int c = 0; c < NDZ; c++)
    for (int j = 0; j < NDRIZ; j++) {
      char part[24];
      snprintf(part, sizeof(part), "FillDriz%d_%d", c, j);
      drizE[c][j] = scene::find(part);
    }
  for (int c = 0; c < NGC; c++)
    for (int j = 0; j < NGRAIN; j++) {
      char part[24];
      snprintf(part, sizeof(part), "FillGrain%d_%d", c, j);
      grainE[c][j] = scene::find(part);
    }
  for (int c = 0; c < NSL; c++)
    for (int j = 0; j < NSLICE; j++) {
      char part[24];
      snprintf(part, sizeof(part), "FillSlice%d_%d", c, j);
      sliceE[c][j] = scene::find(part);
    }
  stringE = scene::find("FillString");
  tagE = scene::find("FillTag");
  bagE = scene::find("FillBag");
  for (int j = 0; j < NPUFF; j++) {
    char part[24];
    snprintf(part, sizeof(part), "FillPuff%d", j);
    puffE[j] = scene::find(part);
  }
  {
    char part[24];
    for (int m = 0; m < NMIX; m++) {
      snprintf(part, sizeof(part), "Mix%d", m);
      mixE[m] = scene::find(part);
    }
    for (int c = 0; c < LIQ_FOAM; c++) {
      snprintf(part, sizeof(part), "Fill%d_0", c);
      streamE[c] = scene::find(part);
    }
    for (int k = 0; k < NFOAM; k++) {
      snprintf(part, sizeof(part), "Fill%d_%d", int(LIQ_FOAM), k);
      foamE[k] = scene::find(part);
    }
    for (int k = 0; k < NICE; k++) {
      snprintf(part, sizeof(part), "FillIce%d", k);
      iceE[k] = scene::find(part);
    }
    for (int c = 0; c < NDOTC; c++)
      for (int k = 0; k < NDOT; k++) {
        snprintf(part, sizeof(part), "FillDot%d_%d", c, k);
        dotE[c][k] = scene::find(part);
      }
  }
  sfxArrive = scene::find("SfxArrive");
  sfxWrong = scene::find("SfxWrong");
  sfxLeave = scene::find("SfxLeave");
  sfxOver = scene::find("SfxOver");
  char name[32];
  for (int i = 0; i < NCUST; i++) {
    snprintf(name, sizeof(name), "Cust%d", i + 1);
    cust[i].e = scene::find(name);
    cust[i].e.setVisible(false);
    snprintf(name, sizeof(name), "Cust%dCup", i + 1);
    cust[i].cup = scene::find(name);
    cust[i].cup.setVisible(false);
  }
  ghostLight = scene::find("GhostLight");
  ghostDome = scene::find("GhostDome");
  ghostLight.setVisible(true);  // 늘 켜 두고, 쓰지 않을 때는 멀리 치워 둔다
  ghostLight.setPosition({0, LIGHT_AWAY, 0});
  ghostDome.setVisible(false);
  for (int i = 0; i < NSHOP_LIGHT; i++) {
    shopLight[i] = scene::find(SHOP_LIGHTS[i]);
    shopOn[i] = shopLight[i] && shopLight[i].visible();
    if (shopOn[i]) shopAt[i] = shopLight[i].position();
  }
  shopLit = true;
  makeCup.setVisible(false);
  if (!player) hyreal::log("Usagi 오브젝트를 찾지 못했습니다");

  camRig.setPosition({CAM_X, 0, CAM_Z});
  camRig.setRotation({0, 180, 0});
  cam.setPosition({0, CAM_Y, 0});
  cam.setRotation({CAM_PITCH, 0, 0});

  const LocalTime t = localTime();
  rngState ^= unsigned(t.second + t.minute * 60 + t.hour * 3600 + t.day * 86400) * 2654435761u;
  if (!rngState) rngState = 1;
  state = INTRO;
  introT = 0;
  introCam = scene::find("intro");
  openT = OPEN_END;
  if (introCam) {
    introCamPos = introCam.position();
    introCam.setActiveCamera();
    openT = 0;
  }
  introHopped = false;
  bowDeg = 0;
  camY = INTRO_CAM_Y;
  camPitch = INTRO_CAM_PITCH;
  cam.setPosition({0, camY, 0});
  cam.setRotation({camPitch, 0, 0});
  anim = 0;
  player.playAnimation("Idle", true);
}

void update(float dt) {
  if (dt > 0.1f) dt = 0.1f;
  const float vw = width(), vh = height();
  portrait = vw < vh * 0.8f;
  if (portrait) {
    S = vw / 480.0f;
    if (vh / S < 900) S = vh / 900.0f;  // 덜 길쭉한 화면은 높이에 맞춘다
  } else {
    // 폰을 눕힌 것처럼 낮은 화면에서는 기준 높이를 줄여 글자와 버튼을 키운다
    const float baseH = vh < 700 ? 760.0f : 1080.0f, minW = vh < 700 ? 1300.0f : 1500.0f;
    S = vh / baseH;
    if (vw / minW < S) S = vw / minW;
  }
  if (S < 0.05f) S = 0.05f;
  W = width() / S;
  H = height() / S;
  const Pointer p = pointer();
  mx = p.x / S;
  my = p.y / S;
  clicked = p.pressed;
  if (p.released) {
    pointerStale = true;
    staleX = p.x;
    staleY = p.y;
  }
  if (pointerStale && !p.down && !p.pressed) {
    if (fabsf(p.x - staleX) > 3 || fabsf(p.y - staleY) > 3) pointerStale = false;
    else mx = my = -100000;  // 어느 버튼 위에도 없다
  }
  if (answerHold > 0) answerHold -= dt;
  for (int i = 0; i < NKEY; i++) {
    const bool down = key(KEYS[i]);
    keyHit[i] = down && !keyWas[i];
    keyWas[i] = down;
  }

  ui::scale(S, S);

  if (state == INTRO) intro(dt);
  else aimCamera(dt);
  if (state == PLAY) play(dt);
  update3D(dt);

  if (state == PLAY || state == OVER) drawDark();
  if (state == PLAY) drawShock(dt);
  if (state == PLAY) drawFocus();
  if (state == PLAY) {
    for (int i = 0; i < NCUST; i++)
      if (cust[i].active && cust[i].st == 1) drawBubble(cust[i], work.on && work.cust == i);
    const bool wasClicked = clicked, held = answerHold > 0;
    if (held) clicked = false;  // 보기만 막는다. 위쪽 버튼(마감하기 …)은 그대로 눌린다
    drawPanel();
    if (held) clicked = wasClicked;
    drawHud();
  }
  if (state == PLAY || state == OVER) drawPopups(dt);
  if (state == INTRO) drawIntro();
  else if (state == TITLE) drawTitle();
  else if (state == MENU) drawMenu();
  else if (state == OVER) drawOver();
}
