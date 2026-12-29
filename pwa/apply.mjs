// 웹으로 내보낸 폴더(dist)에 PWA와 공유 미리보기를 넣는다: 매니페스트, 아이콘, 서비스 워커, 썸네일, 그리고 index.html의 연결.
// 에디터는 내보낼 때마다 dist를 새로 만들므로, 내보낸 뒤에 매번 돌린다:  node pwa/apply.mjs
import { createHash } from "node:crypto";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** 배포한 주소. 카카오톡 같은 메신저는 썸네일(og:image)을 온전한 주소로 적어야 읽는다. */
const SITE = "https://starbucks-dist.vercel.app";
const TITLE = "비바 바리스타";
const APP_NAME = "바리스타 시험";
const DESCRIPTION = "손님의 주문으로 음료를 만들어요";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "dist");
const FILES = ["manifest.webmanifest", "sw.js", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "og.png"];
// 메신저와 SNS는 썸네일을 주소별로 오래 기억한다. 그림이 바뀌면 주소도 바뀌도록 파일 내용에서 뽑은 꼬리표를 붙인다.
const OG_VERSION = createHash("sha1").update(await readFile(join(here, "og.png"))).digest("hex").slice(0, 8);
// 로딩 화면: 엔진은 모델을 받는 대로 그려서, 스크립트가 손님을 숨기기 전까지 모델이 제자리가 아닌 곳에 보인다.
// 스크립트(scripts.wasm)는 모델을 다 받은 뒤에 받으므로, 그것을 받을 때까지 화면을 덮고 받은 모델 수로 진행을 보여 준다.
// 색은 게임이 시작할 때 덮는 어둠(main.cpp의 drawIntro)과 같아서 이어져 보인다.
const player = JSON.parse(await readFile(join(dist, "player.json"), "utf8"));
const scene = JSON.parse(await readFile(join(dist, "projects", player.project, player.scene), "utf8"));
const MODELS = new Set(scene.entities.map((e) => (e.asset ?? "").split("?")[0].split("/").pop()).filter(Boolean)).size;
// 플레이어는 모델을 하나씩 차례로 받는다. 처음부터 한꺼번에 받아 두게 해서, 차례가 왔을 때는 이미 받은 것을 쓰게 한다.
const ASSETS = [...new Set(scene.entities.map((e) => (e.asset ?? "").split("?")[0]).filter(Boolean))];
// 스크립트(scripts.wasm)는 넣지 않는다: 로딩 화면이 그것을 받는 때를 보고 걷히므로, 미리 받으면 곧바로 걷혀 버린다.
const PRELOAD = ASSETS.map((asset) => `/projects/${player.project}/res/${asset}`)
  .map((href) => `    <link rel="preload" as="fetch" crossorigin="anonymous" href="${encodeURI(href)}" />
`)
  .join("");
const LOADING = `    <style>
      #loading { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
        background: #1c120d; color: #f3e6d8; font: 600 16px system-ui, sans-serif; transition: opacity 0.35s; }
      #loading img { width: 96px; height: 96px; border-radius: 24px; animation: loading-bob 1.2s ease-in-out infinite; }
      #loading .bar { width: min(220px, 60vw); height: 8px; border-radius: 4px; background: rgba(255, 255, 255, 0.14); overflow: hidden; }
      #loading .bar i { display: block; width: 4%; height: 100%; border-radius: 4px; background: #00a862; transition: width 0.3s; }
      @keyframes loading-bob { 50% { transform: translateY(-8px); } }
    </style>
    <script>
      (() => {
        const el = document.createElement("div");
        el.id = "loading";
        el.innerHTML = '<img src="/icon-192.png" alt="" /><div>가게 문을 여는 중…</div><div class="bar"><i></i></div>';
        const mount = () => document.body.appendChild(el);
        if (document.body) mount();
        else addEventListener("DOMContentLoaded", mount);
        const seen = new Set();
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          el.querySelector("i").style.width = "100%";
          setTimeout(() => {
            el.style.opacity = "0";
            setTimeout(() => el.remove(), 400);
          }, 250);
        };
        const read = (list) => {
          for (const entry of list.getEntries()) {
            const name = entry.name.split("?")[0].split("/").pop();
            if (name.endsWith(".glb")) seen.add(name);
            if (name === "scripts.wasm") finish();
          }
          if (!done) el.querySelector("i").style.width = Math.min(95, 4 + (seen.size / ${MODELS}) * 91) + "%";
        };
        try {
          new PerformanceObserver(read).observe({ type: "resource", buffered: true });
        } catch {
          finish();
        }
        setTimeout(finish, 120000); // 무슨 일이 있어도 화면을 영영 덮어 두지는 않는다
      })();
    </script>
`;
const START = "    <!-- pwa:start -->\n";
const END = "    <!-- pwa:end -->\n";
const HEAD = `${START}${PRELOAD}    <link rel="icon" type="image/png" href="/icon-192.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="${APP_NAME}" />
    <link rel="apple-touch-icon" href="/icon-192.png" />
    <meta name="description" content="${DESCRIPTION}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${APP_NAME}" />
    <meta property="og:title" content="${TITLE}" />
    <meta property="og:description" content="${DESCRIPTION}" />
    <meta property="og:url" content="${SITE}/" />
    <meta property="og:image" content="${SITE}/og.png?v=${OG_VERSION}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script>
      if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
    </script>
${LOADING}${END}`;

for (const name of FILES) await copyFile(join(here, name), join(dist, name));
const page = join(dist, "index.html");
let html = (await readFile(page, "utf8")).replace(/\r\n/g, "\n"); // git이 줄바꿈을 CRLF로 바꿔 놓았어도 표시를 찾는다
// 앞서 넣은 것이 있으면 걷어 내고 다시 넣는다.
const from = html.indexOf(START);
const to = html.indexOf(END);
if (from >= 0 && to > from) html = html.slice(0, from) + html.slice(to + END.length);
else if (html.includes('rel="manifest"')) throw new Error("index.html에 표시 없이 넣은 PWA 연결이 있습니다. 다시 내보낸 뒤 돌려 주세요");
if (!html.includes("</head>")) throw new Error("index.html에서 </head>를 찾지 못했습니다");
// 탭에 보이는 이름도 바꾼다 (화면이 뜨면 player.json의 제목으로 다시 바뀐다).
html = html.replace(/<title>.*?<\/title>/, () => `<title>${TITLE}</title>`).replace("  </head>", () => HEAD + "  </head>");
await writeFile(page, html);
console.log("index.html에 연결을 넣었습니다. dist에 넣은 파일: " + FILES.join(", "));
