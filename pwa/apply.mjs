// 웹으로 내보낸 폴더(dist)에 PWA를 넣는다: 매니페스트, 아이콘, 서비스 워커, 그리고 index.html의 연결.
// 에디터는 내보낼 때마다 dist를 새로 만들므로, 내보낸 뒤에 매번 돌린다:  node pwa/apply.mjs
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "dist");
const FILES = ["manifest.webmanifest", "sw.js", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const HEAD = `    <link rel="icon" type="image/png" href="/icon-192.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="STARBUCKS" />
    <link rel="apple-touch-icon" href="/icon-192.png" />
    <script>
      if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
    </script>
`;

for (const name of FILES) await copyFile(join(here, name), join(dist, name));
const page = join(dist, "index.html");
const html = await readFile(page, "utf8");
if (html.includes('rel="manifest"')) console.log("index.html: 이미 들어 있습니다");
else if (!html.includes("</head>")) throw new Error("index.html에서 </head>를 찾지 못했습니다");
else {
  // 탭에 보이는 이름도 앱 이름으로 바꾼다 (화면이 뜨면 player.json의 제목으로 다시 바뀐다).
  await writeFile(page, html.replace(/<title>.*?<\/title>/, () => "<title>STARBUCKS</title>").replace("</head>", () => HEAD + "  </head>"));
  console.log("index.html: PWA 연결을 넣었습니다");
}
console.log("dist에 넣은 파일: " + FILES.join(", "));
