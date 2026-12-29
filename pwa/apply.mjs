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
const START = "    <!-- pwa:start -->\n";
const END = "    <!-- pwa:end -->\n";
const HEAD = `${START}    <link rel="icon" type="image/png" href="/icon-192.png" />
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
${END}`;

for (const name of FILES) await copyFile(join(here, name), join(dist, name));
const page = join(dist, "index.html");
let html = await readFile(page, "utf8");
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
