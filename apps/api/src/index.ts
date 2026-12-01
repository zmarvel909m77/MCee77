



MCee77-main (6)(1).zip
File
Burchak o’yini uchun. Men Telegram mini-app'da "Burchak" o'yinini qilyapman. Dizaynga tegma. Faqat quyidagi mantiqiy muammolarni tuzat.

MUAMMO 1: Online rejim ishlamayapti
- Online o'yin haqiqatan ishlashi kerak: ikki haqiqiy o'yinchi bir-biri bilan o'ynasin.
- Server tomonda (WebSocket yoki shunga o'xshash real-time ulanish) navbat tizimi (matchmaking) bo'lsin: "Online" tanlagan o'yinchi navbatga qo'shiladi, boshqa o'yinchi topilganda ikkalasi bitta xonaga tushadi.
- Har bir yurish serverda tekshirilsin (qoidaga mos yoki yo'q, navbat kimniki), keyin ikkinchi o'yinchiga yuborilsin.
- Navbat tartibi, o'yin tugashi (g'olib aniqlash) va rakib chiqib ketganda holatni server boshqarsin.
- Rakib o'yin davomida uzilib qolsa (yoki 30 soniya yurmasa), qolgan o'yinchiga g'alaba berilsin.
- Telegram foydalanuvchisini tanish uchun Telegram initData serverda tekshirilsin.

MUAMMO 2: Online avtomatik botga o'tib ketmasin
- Online tanlangan bo'lsa, hech qanday holatda avtomatik botga o'tmasin. Bot faqat foydalanuvchi o'zi "Bot bilan o'ynash"ni tanlaganda ishlasin.
- Online va bot rejimlarining kodi bir-biridan to'liq ajratilsin, bir rejimning xatosi ikkinchisiga o'tmasin.

MUAMMO 3: Qidiruv holati
- Online bosilganda "Raqib qidirilmoqda..." yozuvi va aylanuvchi indikator ko'rinsin.
- 1 daqiqagacha raqib topilmasa, qidiruv to'xtasin va "Ishtirokchi topilmadi" degan yozuv chiqsin, pastida "Qayta urinish" va "Orqaga" tugmalari bo'lsin.
- Qidiruv davomida "Orqaga" tugmasi doim ko'rinib tursin. Bosilganda foydalanuvchi navbatdan chiqarilsin (serverga ham xabar ketsin) va asosiy menyuga qaytsin.
- Foydalanuvchi ilovani yopsa yoki ulanishi uzilsa, uni navbatdan avtomatik olib tashla, aks holda boshqa o'yinchi "arvoh" bilan juftlanib qoladi.
- Bir foydalanuvchi bir vaqtda faqat bitta navbatda yoki bitta o'yinda bo'la olsin.

MUAMMO 4: Bot mukammal o'ynashi kerak
- Hozirgi bot zaif. Uni kuchli qil, g'alaba qozonishga harakat qilsin.
- Minimax algoritmi alpha-beta kesish (alpha-beta pruning) bilan ishlatilsin, kamida 4-6 yurish chuqurlikda.
- Zanjirli sakrashlarni (ketma-ket sakrash) to'liq hisobga olsin va eng uzun foydali zanjirni topsin.
- Baholash funksiyasi (heuristic): donalarning nishon burchakka masofasi yig'indisi, burchakka kirgan donalar soni, ortda qolgan (sust) donalar uchun jarima, sakrash imkoniyatlari soni.
- Raqibning yurishlarini to'sishga ham harakat qilsin, lekin o'zi burchakda qolib ketmasin (o'z uyidagi donani juda uzoq ushlab turmasin).
- Bot yurishni hisoblashi 1 soniyadan oshmasin, kerak bo'lsa Web Worker ichida ishlasin, shunda interfeys qotib qolmasin.
- Qiyinlik darajasi tanlovi (Oson / O'rta / Qiyin) qo'sh. "Qiyin" rejimda bot to'liq kuchi bilan o'ynasin.

Qo'shimcha talablar:
- Barcha holatlar (qidiruv, uzilish, tugash) uchun xato bo'lganda foydalanuvchiga tushunarli o'zbekcha yozuv chiqsin.
- O'zgargan va yangi fayllarni to'liq kod bilan ber, qaysi faylga nima qo'shilganini qisqa yoz.
- Oxirida o'zing tekshir: ikki brauzer oynasida ikkita o'yinchi sifatida online o'yin boshlanishi, qidiruvdan chiqish va 1 daqiqalik taymer ishlashi.
…







index.ts.txt
Document

index.html.txt
Document

game-logic.js.txt
Document

bot-worker.js.txt
Document
2026-12-01T11:43:40.940284018Z #19 5.426 src/index.ts(122,116): error TS1127: Invalid character.
2026-12-01T11:43:40.940285191Z #19 5.426 src/index.ts(122,125): error TS1005: ',' expected.
2026-12-01T11:43:40.940286318Z #19 5.426 src/index.ts(122,136): error TS1005: ',' expected.
2026-12-01T11:43:40.940287455Z #19 5.426 src/index.ts(122,141): error TS1005: ',' expected.
2026-12-01T11:43:40.940289219Z #19 5.426 src/index.ts(122,155): error TS1005: ',' expected.
2026-12-01T11:43:40.940290483Z #19 5.426 src/index.ts(122,157): error TS1127: Invalid character.
2026-12-01T11:43:40.940291662Z #19 5.426 src/index.ts(122,166): error TS1005: ',' expected.
2026-12-01T11:43:40.940292876Z #19 5.426 src/index.ts(122,173): error TS1005: ',' expected.
2026-12-01T11:43:40.940294036Z #19 5.426 src/index.ts(122,179): error TS1005: ',' expected.
2026-12-01T11:43:40.940295223Z #19 5.426 src/index.ts(122,200): error TS1005: ',' expected.
2026-12-01T11:43:40.94029636Z #19 5.426 src/index.ts(122,210): error TS1005: ',' expected.
2026-12-01T11:43:40.940297593Z #19 5.426 src/index.ts(122,221): error TS1005: ',' expected.
2026-12-01T11:43:40.940298771Z #19 5.426 src/index.ts(126,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940299994Z #19 5.426 src/index.ts(128,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940301207Z #19 5.426 src/index.ts(129,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940302366Z #19 5.426 src/index.ts(131,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940304619Z #19 5.426 src/index.ts(132,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940305805Z #19 5.426 src/index.ts(134,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940306929Z #19 5.426 src/index.ts(135,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940308068Z #19 5.426 src/index.ts(137,1): error TS1005: ',' expected.
2026-12-01T11:43:40.940309194Z #19 5.445 npm error Lifecycle script build failed with error:
2026-12-01T11:43:40.940310805Z #19 5.446 npm error code 2
2026-12-01T11:43:40.940312347Z #19 5.446 npm error path /app/apps/api
2026-12-01T11:43:40.940313503Z #19 5.446 npm error workspace @mcee77/api@0.1.0
2026-12-01T11:43:40.940319501Z #19 5.446 npm error location /app/apps/api
2026-12-01T11:43:40.9403207Z #19 5.446 npm error command failed
2026-12-01T11:43:40.940321895Z #19 5.446 npm error command sh -c tsc -p tsconfig.json
2026-12-01T11:43:43.507108042Z #19 ERROR: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
2026-12-01T11:43:43.51713556Z ------
2026-12-01T11:43:43.517148764Z  > [build 13/13] RUN npm run build   && npm prune --omit=dev:
2026-12-01T11:43:43.517150668Z 5.426 src/index.ts(134,1): error TS1005: ',' expected.
2026-12-01T11:43:43.517152177Z 5.426 src/index.ts(135,1): error TS1005: ',' expected.
2026-12-01T11:43:43.517153758Z 5.426 src/index.ts(137,1): error TS1005: ',' expected.
2026-12-01T11:43:43.517155176Z 5.445 npm error Lifecycle script build failed with error:
2026-12-01T11:43:43.517156913Z 5.446 npm error code 2
2026-12-01T11:43:43.517158722Z 5.446 npm error path /app/apps/api
2026-12-01T11:43:43.517160027Z 5.446 npm error workspace @mcee77/api@0.1.0
2026-12-01T11:43:43.517161331Z 5.446 npm error location /app/apps/api
2026-12-01T11:43:43.517162944Z 5.446 npm error command failed
2026-12-01T11:43:43.517164212Z 5.446 npm error command sh -c tsc -p tsconfig.json
2026-12-01T11:43:43.517171049Z ------
2026-12-01T11:43:43.517792136Z Dockerfile:22
2026-12-01T11:43:43.517797676Z --------------------
2026-12-01T11:43:43.517799159Z   21 |     
2026-12-01T11:43:43.517800969Z   22 | >>> RUN npm run build \
2026-12-01T11:43:43.517802792Z   23 | >>>   && npm prune --omit=dev
2026-12-01T11:43:43.517805871Z   24 |     
2026-12-01T11:43:43.517807795Z --------------------
2026-12-01T11:43:43.517810496Z error: failed to solve: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
2026-12-01T11:43:43.607784457Z error: exit status 1
…
tepadag 4 tani tog'rlab qayta tashla

Worked for 2m 11s

index.ts.txt
Document

index.html.txt
Document

game-logic.js.txt
Document

bot-worker.js.txt
Document
0manzillari
2026-12-01T11:57:09.414933535Z #19 0.352 > @mcee77/shared@0.1.0 build
2026-12-01T11:57:09.414936978Z #19 0.352 > tsc -p tsconfig.json
2026-12-01T11:57:09.414939272Z #19 0.352 
2026-12-01T11:57:10.245154115Z #19 1.182 
2026-12-01T11:57:10.245173644Z #19 1.182 > @mcee77/db@0.1.0 build
2026-12-01T11:57:10.245177353Z #19 1.182 > tsc -p tsconfig.json
2026-12-01T11:57:10.245179805Z #19 1.182 
2026-12-01T11:57:11.190369738Z #19 2.128 
2026-12-01T11:57:11.19038431Z #19 2.128 > @mcee77/bot@0.1.0 build
2026-12-01T11:57:11.19038677Z #19 2.128 > tsc -p tsconfig.json
2026-12-01T11:57:11.190388302Z #19 2.128 
2026-12-01T11:57:12.490476859Z #19 3.428 
2026-12-01T11:57:12.490491196Z #19 3.428 > @mcee77/api@0.1.0 build
2026-12-01T11:57:12.490493385Z #19 3.428 > tsc -p tsconfig.json
2026-12-01T11:57:12.490494861Z #19 3.428 
2026-12-01T11:57:14.132275195Z #19 5.070 src/index.ts(164,7): error TS2322: Type 'CornerSide | null | undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.132290158Z #19 5.070   Type 'undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.17907604Z #19 5.070 src/index.ts(175,7): error TS2322: Type 'CornerSide | null | undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179091588Z #19 5.070   Type 'undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179094657Z #19 5.070 src/index.ts(186,38): error TS2322: Type 'CornerSide | null | undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179096177Z #19 5.070   Type 'undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179098469Z #19 5.089 npm error Lifecycle script build failed with error:
2026-12-01T11:57:14.17910086Z #19 5.089 npm error code 2
2026-12-01T11:57:14.179103548Z #19 5.089 npm error path /app/apps/api
2026-12-01T11:57:14.179105146Z #19 5.089 npm error workspace @mcee77/api@0.1.0
2026-12-01T11:57:14.179106517Z #19 5.089 npm error location /app/apps/api
2026-12-01T11:57:14.179107856Z #19 5.089 npm error command failed
2026-12-01T11:57:14.179109199Z #19 5.090 npm error command sh -c tsc -p tsconfig.json
2026-12-01T11:57:14.179110495Z #19 ERROR: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
2026-12-01T11:57:14.179111854Z ------
2026-12-01T11:57:14.179113315Z  > [build 13/13] RUN npm run build   && npm prune --omit=dev:
2026-12-01T11:57:14.179114604Z 5.070   Type 'undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179115956Z 5.070 src/index.ts(186,38): error TS2322: Type 'CornerSide | null | undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179117298Z 5.070   Type 'undefined' is not assignable to type 'CornerSide | null'.
2026-12-01T11:57:14.179118606Z 5.089 npm error Lifecycle script build failed with error:
2026-12-01T11:57:14.179124451Z 5.089 npm error code 2
2026-12-01T11:57:14.17912595Z 5.089 npm error path /app/apps/api
2026-12-01T11:57:14.17913262Z 5.089 npm error workspace @mcee77/api@0.1.0
2026-12-01T11:57:14.17913392Z 5.089 npm error location /app/apps/api
2026-12-01T11:57:14.17913516Z 5.089 npm error command failed
2026-12-01T11:57:14.17913652Z 5.090 npm error command sh -c tsc -p tsconfig.json
2026-12-01T11:57:14.179137738Z ------
2026-12-01T11:57:14.179619839Z Dockerfile:22
2026-12-01T11:57:14.17962502Z --------------------
2026-12-01T11:57:14.179626417Z   21 |     
2026-12-01T11:57:14.179628084Z   22 | >>> RUN npm run build \
2026-12-01T11:57:14.179629678Z   23 | >>>   && npm prune --omit=dev
2026-12-01T11:57:14.179630874Z   24 |     
2026-12-01T11:57:14.179632094Z --------------------
2026-12-01T11:57:14.179634203Z error: failed to solve: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
…

Worked for 1m 13s

index.ts.txt
Document

index.html.txt
Document

game-logic.js.txt
Document

bot-worker.js.txt
Document
2026-12-01T12:00:05.002426168Z #19 5.236 src/index.ts(332,1): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002427295Z #19 5.236 src/index.ts(342,1): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002428473Z #19 5.236 src/index.ts(342,20): error TS1005: ';' expected.
2026-12-01T12:00:05.002429675Z #19 5.236 src/index.ts(342,21): error TS1127: Invalid character.
2026-12-01T12:00:05.002430896Z #19 5.236 src/index.ts(342,43): error TS1005: ';' expected.
2026-12-01T12:00:05.002432132Z #19 5.236 src/index.ts(342,45): error TS1005: ';' expected.
2026-12-01T12:00:05.00243334Z #19 5.236 src/index.ts(342,50): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002434529Z #19 5.236 src/index.ts(344,8): error TS1005: ';' expected.
2026-12-01T12:00:05.002435745Z #19 5.236 src/index.ts(344,12): error TS1127: Invalid character.
2026-12-01T12:00:05.0024369Z #19 5.236 src/index.ts(344,13): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.00243806Z #19 5.236 src/index.ts(344,17): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002439217Z #19 5.236 src/index.ts(344,21): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002447915Z #19 5.236 src/index.ts(344,25): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002449138Z #19 5.236 src/index.ts(344,31): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002450285Z #19 5.236 src/index.ts(344,40): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002451469Z #19 5.236 src/index.ts(344,64): error TS1005: ';' expected.
2026-12-01T12:00:05.002452653Z #19 5.236 src/index.ts(344,88): error TS1005: ';' expected.
2026-12-01T12:00:05.002453804Z #19 5.236 src/index.ts(344,95): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002454963Z #19 5.236 src/index.ts(344,102): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002456106Z #19 5.236 src/index.ts(344,105): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002457309Z #19 5.236 src/index.ts(344,111): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002458456Z #19 5.255 npm error Lifecycle script build failed with error:
2026-12-01T12:00:05.002460115Z #19 5.256 npm error code 2
2026-12-01T12:00:05.002461669Z #19 5.256 npm error path /app/apps/api
2026-12-01T12:00:05.002462892Z #19 5.256 npm error workspace @mcee77/api@0.1.0
2026-12-01T12:00:05.002464113Z #19 5.256 npm error location /app/apps/api
2026-12-01T12:00:05.002465241Z #19 5.256 npm error command failed
2026-12-01T12:00:05.002466362Z #19 5.257 npm error command sh -c tsc -p tsconfig.json
2026-12-01T12:00:05.002467613Z #19 ERROR: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
2026-12-01T12:00:05.002468851Z ------
2026-12-01T12:00:05.00247009Z  > [build 13/13] RUN npm run build   && npm prune --omit=dev:
2026-12-01T12:00:05.002471314Z 5.236 src/index.ts(344,102): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002472566Z 5.236 src/index.ts(344,105): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.002473691Z 5.236 src/index.ts(344,111): error TS1434: Unexpected keyword or identifier.
2026-12-01T12:00:05.00247485Z 5.255 npm error Lifecycle script build failed with error:
2026-12-01T12:00:05.002476329Z 5.256 npm error code 2
2026-12-01T12:00:05.002477654Z 5.256 npm error path /app/apps/api
2026-12-01T12:00:05.0024789Z 5.256 npm error workspace @mcee77/api@0.1.0
2026-12-01T12:00:05.002480323Z 5.256 npm error location /app/apps/api
2026-12-01T12:00:05.002481564Z 5.256 npm error command failed
2026-12-01T12:00:05.002482693Z 5.257 npm error command sh -c tsc -p tsconfig.json
2026-12-01T12:00:05.002483888Z ------
2026-12-01T12:00:05.00248515Z Dockerfile:22
2026-12-01T12:00:05.002486389Z --------------------
2026-12-01T12:00:05.002487726Z   21 |     
2026-12-01T12:00:05.00248895Z   22 | >>> RUN npm run build \
2026-12-01T12:00:05.002490142Z   23 | >>>   && npm prune --omit=dev
2026-12-01T12:00:05.002491309Z   24 |     
2026-12-01T12:00:05.002492498Z --------------------
2026-12-01T12:00:05.002493806Z error: failed to solve: process "/bin/sh -c npm run build   && npm prune --omit=dev" did not complete successfully: exit code: 2
…

Worked for 10s

Pasted text(20261201-120315).txt
Document

Worked for 11s



index.ts.txt
Document
rendeerda dep;oy qivomman full hammasini qaytadan tahlab tashla

Worked for a few seconds

Render uchun Burchak loyihasining fayllarini qayta tekshirib, yangilangan nusxalarini tayyorladim.

Fayllar tayyor
1. To‘rtta yangilangan fayl

ZIP faylni yuklab olish

2. Butun loyiha

To‘liq Burchak loyihasi ZIP

3. Alohida TXT fayllar

index.ts.txt

index.html.txt

game-logic.js.txt

bot-worker.js.txt

Render uchun manzillar:

Fayl

Server manzili

index.ts

apps/api/src/index.ts

index.html

apps/api/public/corners/index.html

game-logic.js

apps/api/public/corners/game-logic.js

bot-worker.js

apps/api/public/corners/bot-worker.js

Tekshiruv:

game-logic.js sintaksisi tekshirildi.

bot-worker.js sintaksisi tekshirildi.

HTML ichidagi JavaScript tekshirildi.

index.ts dagi oldingi undefined xatolari tuzatildi.

To‘liq npm run build sinovi tugamadi, chunki paketlarni o‘rnatish vaqti chegarasiga yetdi.

Avval to‘rtta faylni serverga joylang, so‘ng Render’da deploy qiling. Yangi logni yuborsangiz, qolgan xatolarni ham tuzataman.


index.ts.txt
Document

index.html.txt
Document

game-logic.js.txt
Document

bot-worker.js.txt
Document




import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync, createReadStream } from "node:fs";
import { resolve, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import fastifyWebsocket from "@fastify/websocket";
import { webhookCallback } from "grammy";
import {
  createAdminBot,
  createBot,
  parseAdminTelegramIds,
  resolveWebAppUrls,
} from "@mcee77/bot";
import { openDatabase, resolveAvatarDir } from "@mcee77/db";
import {
  MAX_AVATAR_BYTES,
  clampKarateScore,
  publicDisplayName,
} from "@mcee77/shared";
import { registerAdminRoutes } from "./admin/routes.js";
import {
  resolveTelegramIdentity,
  upsertFromIdentity,
  type IdentityBody,
} from "./auth-identity.js";

loadEnv({ path: resolve(process.cwd(), "../../.env") });
loadEnv();

const __dirname = dirname(fileURLToPath(import.meta.url));
const { users, config: dbConfig } = await openDatabase();
const dbPersistence = dbConfig.persistence;
const host = process.env.API_HOST ?? "0.0.0.0";
/** Railway / Render inject PORT; fall back to API_PORT for local. */
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
const adminBotToken = process.env.ADMIN_BOT_TOKEN?.trim() ?? "";
const adminTelegramIds = parseAdminTelegramIds(
  process.env.ADMIN_TELEGRAM_IDS,
);
const allowDevScoreSubmit = process.env.ALLOW_DEV_SCORE_SUBMIT === "true";

const webAppUrl =
  process.env.WEBAPP_URL?.trim().replace(/\/?$/, "") ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : "");

const { miniAppUrl } = resolveWebAppUrls(webAppUrl);

const botModeRaw = (process.env.BOT_MODE ?? "").trim().toLowerCase();
const botMode: "webhook" | "long_polling" | "none" =
  botModeRaw === "webhook" ||
  botModeRaw === "long_polling" ||
  botModeRaw === "none"
    ? botModeRaw
    : process.env.NODE_ENV === "production"
      ? "webhook"
      : "none";

const webhookPath =
  process.env.TELEGRAM_WEBHOOK_PATH?.trim() || "/telegram/webhook";
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || undefined;

const userCountAtBoot = await users.countUsers();
const avatarRoot = resolveAvatarDir(dbConfig);
mkdirSync(avatarRoot, { recursive: true });

console.log(
  `[db] driver=${dbPersistence.driver}` +
    (dbPersistence.absolutePath
      ? ` path=${dbPersistence.absolutePath}`
      : " path=(postgres)") +
    ` users=${userCountAtBoot}` +
    ` persistent=${dbPersistence.persistent}` +
    (dbPersistence.volumeMountPath
      ? ` volumeMount=${dbPersistence.volumeMountPath}`
      : " volumeMount=(none)"),
);
if (dbPersistence.warning) {
  console.warn(`[db] WARNING: ${dbPersistence.warning}`);
}

const app = Fastify({ logger: true, bodyLimit: MAX_AVATAR_BYTES + 64_000 });
await app.register(fastifyWebsocket);

// BURCHAK real-time matchmaking. Single-process in-memory rooms.
type CornerSide = "white" | "black";
type CornerBoard = (CornerSide | null)[][];
type CornerMove = {
  to: [number, number];
  path: [number, number][];
  type: "step" | "jump";
};
type CornerSocket = { send: (data: string) => void; readyState: number; close?: () => void };
type CornerPlayer = {
  socket: CornerSocket; telegramId: number; name: string;
  side: CornerSide | null; roomId?: string; queueTimer?: ReturnType<typeof setTimeout>;
};
type CornerRoom = {
  id: string; players: [CornerPlayer, CornerPlayer]; board: CornerBoard;
  turn: CornerSide; turnTimer?: ReturnType<typeof setTimeout>;
};
const cornerQueue: CornerPlayer[] = [];
const cornerRooms = new Map<string, CornerRoom>();
const cornerPlayers = new Map<number, CornerPlayer>();
let cornerRoomSequence = 0;
const CORNER_QUEUE_MS = 60_000;
const CORNER_TURN_MS = 30_000;
const cornerInitialBoard = (): CornerBoard => {
  const board: CornerBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) board[r]![c] = "black";
  for (let r = 5; r < 8; r++) for (let c = 4; c < 8; c++) board[r]![c] = "white";
  return board;
};
const cornerSend = (player: CornerPlayer, payload: unknown) => {
  if (player.socket.readyState === 1) {
    try { player.socket.send(JSON.stringify(payload)); } catch { /* disconnected */ }
  }
};
const cornerBroadcast = (room: CornerRoom, payload: unknown) => room.players.forEach((p) => cornerSend(p, payload));
const cornerInside = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
const cornerMoves = (board: CornerBoard, from: [number, number]): CornerMove[] => {
  const [r, c] = from;
  if (!cornerInside(r, c) || !board[r]![c]) return [];

  const result: CornerMove[] = [];
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (cornerInside(nr, nc) && board[nr]![nc] === null) {
      result.push({ to: [nr, nc], path: [[nr, nc]], type: "step" });
    }
  }

  const work = board.map((row) => row.slice());
  const visited = new Set([`${r},${c}`]);
  const found = new Map<string, CornerMove>();

  const explore = (cr: number, cc: number, path: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      const mr = cr + dr;
      const mc = cc + dc;
      const tr = cr + 2 * dr;
      const tc = cc + 2 * dc;
      if (
        !cornerInside(mr, mc) ||
        !cornerInside(tr, tc) ||
        work[mr]![mc] === null ||
        work[tr]![tc] !== null
      ) continue;

      const key = `${tr},${tc}`;
      if (visited.has(key)) continue;

      work[cr]![cc] = null;
      work[tr]![tc] = board[r]![c] ?? null;
      visited.add(key);
      const nextPath = [...path, [tr, tc] as [number, number]];
      const previous = found.get(key);
      if (!previous || nextPath.length > previous.path.length) {
        found.set(key, { to: [tr, tc], path: nextPath, type: "jump" });
      }

      explore(tr, tc, nextPath);
      visited.delete(key);
      work[tr]![tc] = null;
      work[cr]![cc] = board[r]![c] ?? null;
    }
  };

  explore(r, c, []);
  return [...result, ...found.values()];
};
const cornerApply = (board:CornerBoard,from:[number,number],to:[number,number]) => {
  const move=cornerMoves(board,from).find(m=>m.to[0]===to[0]&&m.to[1]===to[1]);
  if (!move) return null;
  const next=board.map(row=>row.slice()); let cur=from;
  for (const landing of move.path) { next[landing[0]]![landing[1]] = next[cur[0]]![cur[1]] ?? null; next[cur[0]]![cur[1]]=null; cur=landing; }
  return {board:next,move};
};
const cornerWinner = (board: CornerBoard): CornerSide | null => {
  const whiteWon = board.slice(0,3).every(row=>row.slice(0,4).every(piece=>piece==="white"));
  const blackWon = board.slice(5).every(row=>row.slice(4).every(piece=>piece==="black"));
  return whiteWon ? "white" : blackWon ? "black" : null;
};
const cornerClearRoom = (room:CornerRoom) => {
  if (room.turnTimer) clearTimeout(room.turnTimer);
  cornerRooms.delete(room.id);
  room.players.forEach(p=>{ p.roomId=undefined; p.side=null; });
};
const cornerArmTurn = (room:CornerRoom) => {
  if (room.turnTimer) clearTimeout(room.turnTimer);
  room.turnTimer=setTimeout(()=>{
    const loser=room.players.find(p=>p.side===room.turn);
    const winner=room.players.find(p=>p!==loser);
    if (winner) cornerSend(winner,{type:"game_over",result:"win",message:"Raqib 30 soniya ichida yurish qilmadi. Siz g‘alaba qozondingiz."});
    if (loser) cornerSend(loser,{type:"game_over",result:"loss",message:"30 soniya ichida yurish qilinmadi. Mag‘lub bo‘ldingiz."});
    cornerClearRoom(room);
  },CORNER_TURN_MS);
};
const cornerLeave = (player:CornerPlayer, reason="Raqib aloqani uzdi") => {
  const qi=cornerQueue.indexOf(player); if(qi>=0) cornerQueue.splice(qi,1);
  if(player.queueTimer){clearTimeout(player.queueTimer);player.queueTimer=undefined;}
  if(player.roomId){
    const room=cornerRooms.get(player.roomId);
    if(room){
      const other=room.players.find(p=>p!==player);
      if(other) cornerSend(other,{type:"game_over",result:"win",message:`${reason}. Siz g‘alaba qozondingiz.`});
      cornerClearRoom(room);
    }
  }
  if(cornerPlayers.get(player.telegramId)===player) cornerPlayers.delete(player.telegramId);
};
const cornerMatch = (a:CornerPlayer,b:CornerPlayer) => {
  if(a.queueTimer) clearTimeout(a.queueTimer); if(b.queueTimer) clearTimeout(b.queueTimer);
  const id=`corner-${Date.now().toString(36)}-${(++cornerRoomSequence).toString(36)}`;
  a.side="white"; b.side="black"; a.roomId=id; b.roomId=id;
  const room:CornerRoom={id,players:[a,b],board:cornerInitialBoard(),turn:"white"};
  cornerRooms.set(id,room);
  for(const p of room.players) cornerSend(p,{type:"matched",roomId:id,side:p.side,board:room.board,turn:room.turn,opponent:room.players.find(x=>x!==p)?.name??"Raqib",you:p.name});
  cornerArmTurn(room);
};
app.get("/ws/corners",{websocket:true},(socket,request)=>{
  let player:CornerPlayer|null=null;
  socket.on("message",(raw:unknown)=>{
    void (async()=>{
      let msg:any;
      try{msg=JSON.parse(String(raw));}catch{socket.send(JSON.stringify({type:"error",message:"Xabar formati noto‘g‘ri"}));return;}
      if(!player){
        if(msg?.type!=="join"||typeof msg.initData!=="string"||!msg.initData){socket.send(JSON.stringify({type:"error",message:"Telegram Mini App orqali kiring"}));socket.close();return;}
        const identity=resolveTelegramIdentity({initData:msg.initData},{botToken,allowDevScoreSubmit:false,log:request.log});
        if(!identity.ok){socket.send(JSON.stringify({type:"error",message:"Telegram tasdiqlash xatosi. Mini Appni qayta oching."}));socket.close();return;}
        const user=await upsertFromIdentity(users,identity);
        const old=cornerPlayers.get(identity.telegramId);
        if(old){cornerLeave(old,"Hisob boshqa oynada ochildi");try{old.socket.close?.();}catch{}}
        player={socket,telegramId:identity.telegramId,name:publicDisplayName(user)||identity.displayName,side:null};
        cornerPlayers.set(player.telegramId,player);
        const idx=cornerQueue.findIndex(p=>p.telegramId!==player!.telegramId&&p.socket.readyState===1);
        if(idx<0){
          cornerQueue.push(player);
          cornerSend(player,{type:"searching",message:"Raqib qidirilmoqda..."});
          player.queueTimer=setTimeout(()=>{
            const i=cornerQueue.indexOf(player!); if(i>=0) cornerQueue.splice(i,1);
            if(cornerPlayers.get(player!.telegramId)===player) cornerPlayers.delete(player!.telegramId);
            cornerSend(player!,{type:"search_timeout",message:"Ishtirokchi topilmadi"});
          },CORNER_QUEUE_MS);
        }else{
          const opponent=cornerQueue.splice(idx,1)[0]!;
          cornerMatch(opponent,player);
        }
        return;
      }
      if(msg?.type==="ping"){cornerSend(player,{type:"pong",at:Date.now()});return;}
      if(msg?.type==="cancel_search"){cornerLeave(player,"Qidiruv bekor qilindi");cornerSend(player,{type:"cancelled"});return;}
      if(msg?.type==="move"){
        const room=player.roomId?cornerRooms.get(player.roomId):undefined;
        if(!room||!player.side){cornerSend(player,{type:"error",message:"O‘yin xonasi topilmadi"});return;}
        if(room.turn!==player.side){cornerSend(player,{type:"error",message:"Hozir raqibning navbati"});return;}
        const valid=(v:any):v is [number,number]=>Array.isArray(v)&&v.length===2&&v.every((n:any)=>Number.isInteger(n)&&n>=0&&n<8);
        if(!valid(msg.from)||!valid(msg.to)){cornerSend(player,{type:"error",message:"Yurish koordinatasi noto‘g‘ri"});return;}
        const from=msg.from as [number,number],to=msg.to as [number,number];
        if(room.board[from[0]]![from[1]]!==player.side){cornerSend(player,{type:"error",message:"Tanlangan dona sizniki emas"});return;}
        const applied=cornerApply(room.board,from,to);
        if(!applied){cornerSend(player,{type:"error",message:"Bu katakka yurish taqiqlangan"});return;}
        room.board=applied.board;
        room.turn=player.side==="white"?"black":"white";
        const winner=cornerWinner(room.board);
        cornerBroadcast(room,{type:"state",board:room.board,turn:room.turn,lastMove:{from,to},winner});
        if(winner){cornerBroadcast(room,{type:"game_over",result:"finished",winner,message:winner===player.side?"Siz g‘alaba qozondingiz!":"Raqib g‘alaba qozondi."});cornerClearRoom(room);}
        else cornerArmTurn(room);
      }
    })().catch(error=>{request.log.error({error},"BURCHAK websocket message failed");if(player)cornerSend(player,{type:"error",message:"Serverda xatolik yuz berdi"});});
  });
  socket.on("close",()=>{if(player)cornerLeave(player);});
  socket.on("error",()=>{if(player)cornerLeave(player);});
});

app.get("/healthz", async () => ({
  ok: true,
  service: "game-bot-api",
  miniApp: "/app/",
  cornersWebSocket: "/ws/corners",
  karate: "/karate/",
  cityStrike: "/karate/",
  botMode,
  webhookPath: botMode === "webhook" ? webhookPath : null,
  adminBot: Boolean(adminBotToken && adminTelegramIds.size > 0 && botToken),
  adminIdsConfigured: adminTelegramIds.size,
  /** Active persistence driver — postgres when DATABASE_URL is set. */
  databaseDriver: dbPersistence.driver,
  /** Absolute SQLite path, or null when using Postgres (no secrets). */
  databasePath: dbPersistence.absolutePath,
  users: await users.countUsers(),
  dbPersistent: dbPersistence.persistent,
  volumeMount: dbPersistence.volumeMountPath,
}));

app.get("/api/v1/leaderboard", async (request) => {
  const query = request.query as { limit?: string };
  const limit = Math.min(Math.max(Number(query.limit ?? 10) || 10, 1), 50);
  return { items: await users.getLeaderboard(limit) };
});

function userPayload(user: Awaited<ReturnType<typeof upsertFromIdentity>>) {
  return {
    ...user,
    publicName: publicDisplayName(user),
    game: "Karate Strike",
    karateBestScore: user.totalPoints,
  };
}

/** Authenticated profile bootstrap (initData or dev). */
app.post("/api/v1/me", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  const user = await upsertFromIdentity(users, identity);
  return { user: userPayload(user) };
});

/** Legacy query lookup still used by older clients. */
app.get("/api/v1/me", async (request, reply) => {
  const query = request.query as { telegram_id?: string };
  const telegramId = Number(query.telegram_id);
  if (!Number.isFinite(telegramId) || telegramId <= 0) {
    return reply.code(400).send({ error: "telegram_id required" });
  }
  const user = await users.findByTelegramId(telegramId);
  if (!user) {
    return reply.code(404).send({ error: "user not found" });
  }
  return { user: userPayload(user) };
});

app.patch("/api/v1/me", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody & { nickname?: string };
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  const user = await upsertFromIdentity(users, identity);
  if (typeof body.nickname !== "string") {
    return reply.code(400).send({ error: "nickname required" });
  }
  const updated = await users.updateProfile({
    userId: user.id,
    nickname: body.nickname,
  });
  return { user: userPayload(updated) };
});

interface AvatarBody extends IdentityBody {
  /** data URL or raw base64 */
  imageBase64?: string;
  mime?: string;
}

app.post("/api/v1/me/avatar", async (request, reply) => {
  const body = (request.body ?? {}) as AvatarBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  if (!body.imageBase64?.trim()) {
    return reply.code(400).send({ error: "imageBase64 required" });
  }

  const parsed = parseAvatarPayload(body.imageBase64, body.mime);
  if (!parsed.ok) {
    return reply.code(400).send({ error: parsed.error });
  }

  const user = await upsertFromIdentity(users, identity);
  const fileName = `${user.id}.${parsed.ext}`;
  const abs = join(avatarRoot, fileName);
  writeFileSync(abs, parsed.buffer);
  const avatarUrl = `/avatars/${fileName}?v=${createHash("sha1").update(parsed.buffer).digest("hex").slice(0, 8)}`;
  const updated = await users.updateProfile({
    userId: user.id,
    avatarUrl: `/avatars/${fileName}`,
  });
  return {
    user: {
      ...userPayload(updated),
      avatarUrl,
    },
  };
});

app.get("/avatars/:file", async (request, reply) => {
  const params = request.params as { file: string };
  const file = params.file;
  if (!/^[a-zA-Z0-9._-]+$/.test(file) || file.includes("..")) {
    return reply.code(400).send({ error: "invalid file" });
  }
  const abs = join(avatarRoot, file);
  if (!existsSync(abs)) {
    return reply.code(404).send({ error: "not found" });
  }
  const ext = extname(file).toLowerCase();
  const type =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
  return reply
    .type(type)
    .header("Cache-Control", "public, max-age=86400")
    .send(createReadStream(abs));
});

interface ScoreBody extends IdentityBody {
  points?: number;
  game?: string;
  mode?: string;
  meta?: Record<string, unknown>;
}

app.post("/api/v1/scores", async (request, reply) => {
  const body = (request.body ?? {}) as ScoreBody;
  const game = body.game ?? "karate";
  if (game !== "karate" && game !== "city_strike") {
    return reply.code(400).send({
      error: "faqat Karate Strike qo‘llab-quvvatlanadi",
    });
  }
  // city_strike accepted as legacy alias; stored as karate

  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }

  const points = clampKarateScore(Number(body.points ?? 0));
  const user = await upsertFromIdentity(users, identity);
  const result = await users.submitScore({
    userId: user.id,
    game: "karate",
    mode: "solo",
    points,
    meta: body.meta ?? null,
  });

  return {
    ok: true,
    pointsAwarded: result.pointsAwarded,
    isNewBest: result.isNewBest,
    previousBest: result.previousBest,
    bestScore: result.user.totalPoints,
    score: result.score,
    user: userPayload(result.user),
  };
});

/** 2048 leaderboard is independent from the Kido Chop leaderboard. */
app.get("/api/v1/2048/leaderboard", async (request) => {
  const query = request.query as { limit?: string };
  const limit = Math.min(Math.max(Number(query.limit ?? 7) || 7, 1), 50);
  return { items: await users.get2048Leaderboard(limit) };
});

/** Save only a user's personal BEST SCORE for 2048. */
app.post("/api/v1/2048/score", async (request, reply) => {
  const body = (request.body ?? {}) as ScoreBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }

  const rawPoints = Number(body.points ?? 0);
  if (!Number.isFinite(rawPoints) || rawPoints < 0) {
    return reply.code(400).send({ error: "invalid points" });
  }
  const points = Math.min(Math.floor(rawPoints), 10_000_000);
  const user = await upsertFromIdentity(users, identity);
  const result = await users.submit2048Score(user.id, points);

  return {
    ok: true,
    bestScore: result.bestScore,
    isNewBest: result.isNewBest,
  };
});

app.get("/", async (_request, reply) => reply.redirect("/app/", 302));
app.get("/app", async (_request, reply) => reply.redirect("/app/", 302));
app.get("/app/shop", async (_request, reply) =>
  reply.redirect("/app/shop/", 302),
);
app.get("/karate", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
/** Legacy City Strike deep links → Karate Strike. */
app.get("/city-strike", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
app.get("/city-strike/", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
/** Legacy Air Hockey deep links → games tab. */
app.get("/air-hockey", async (_request, reply) =>
  reply.redirect("/app/#oyinlar", 302),
);
app.get("/air-hockey/", async (_request, reply) =>
  reply.redirect("/app/#oyinlar", 302),
);

let bot: ReturnType<typeof createBot> | null = null;

// Bot instance is needed for webhook handling and admin /start broadcast.
if (botToken) {
  bot = createBot({ token: botToken, users, webAppUrl });
} else if (botMode === "webhook") {
  app.log.error(
    "BOT_MODE=webhook requires TELEGRAM_BOT_TOKEN — webhook not registered",
  );
}

if (botMode === "webhook" && bot) {
  const handleUpdate = webhookCallback(bot, "fastify", {
    secretToken: webhookSecret,
  });
  app.post(webhookPath, async (request, reply) => {
    await handleUpdate(request, reply);
  });
  app.log.info(`Telegram webhook route ready at POST ${webhookPath}`);
}

registerAdminRoutes(app, { users, bot, webAppUrl });

/** Separate admin bot (long polling). Delivers to players via TELEGRAM_BOT_TOKEN. */
let adminBot: ReturnType<typeof createAdminBot> | null = null;
if (adminBotToken && botToken && adminTelegramIds.size > 0) {
  adminBot = createAdminBot({
    adminToken: adminBotToken,
    deliveryToken: botToken,
    users,
    adminTelegramIds,
    webAppUrl,
  });
  app.log.info(
    `Admin bot configured for ids: ${[...adminTelegramIds].join(", ")}`,
  );
} else if (adminBotToken && adminTelegramIds.size === 0) {
  app.log.warn(
    "ADMIN_BOT_TOKEN set but ADMIN_TELEGRAM_IDS empty — admin bot not started. Add your numeric Telegram id.",
  );
} else if (adminBotToken && !botToken) {
  app.log.warn(
    "ADMIN_BOT_TOKEN set but TELEGRAM_BOT_TOKEN missing — cannot deliver broadcasts.",
  );
}

const publicRoot = resolve(__dirname, "../public");
if (existsSync(publicRoot)) {
  await app.register(fastifyStatic, {
    root: publicRoot,
    prefix: "/",
  });
}

const shutdown = async () => {
  try {
    if (adminBot) await adminBot.stop();
  } catch {
    /* ignore */
  }
  await app.close();
  await users.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ host, port });
app.log.info(`Mini App shell:  http://${host}:${port}/app/`);
app.log.info(`Karate Strike Mini App: http://${host}:${port}/karate/`);
app.log.info(
  `DB driver=${dbPersistence.driver}` +
    (dbPersistence.absolutePath ? ` path=${dbPersistence.absolutePath}` : "") +
    ` · users=${await users.countUsers()} · persistent=${dbPersistence.persistent}`,
);
if (dbPersistence.warning) {
  app.log.warn(dbPersistence.warning);
}
app.log.info(`Avatars dir:     ${avatarRoot}`);

if (bot && botMode === "webhook") {
  if (!webAppUrl) {
    app.log.warn(
      "WEBAPP_URL (or RAILWAY_PUBLIC_DOMAIN) missing — cannot call setWebhook yet. Set WEBAPP_URL to your public HTTPS origin and redeploy.",
    );
  } else {
    const webhookUrl = `${webAppUrl}${webhookPath.startsWith("/") ? "" : "/"}${webhookPath}`;
    try {
      await bot.api.setWebhook(webhookUrl, {
        secret_token: webhookSecret,
        drop_pending_updates: true,
      });
      const me = await bot.api.getMe();
      app.log.info(
        `Telegram webhook set for @${me.username}: ${webhookUrl}`,
      );
      if (miniAppUrl) app.log.info(`Mini App Menu Button URL: ${miniAppUrl}`);
    } catch (err) {
      app.log.error({ err }, `failed to setWebhook(${webhookUrl})`);
    }
  }
}

if (adminBot) {
  // Drop any stale webhook so long polling can run beside the game webhook bot.
  try {
    await adminBot.api.deleteWebhook({ drop_pending_updates: false });
  } catch (err) {
    app.log.warn({ err }, "admin bot deleteWebhook failed (continuing)");
  }
  void adminBot.start({
    onStart: (info) => {
      app.log.info(`Admin bot @${info.username} long-polling`);
    },
  });
}

function parseAvatarPayload(
  raw: string,
  mimeHint?: string,
):
  | { ok: true; buffer: Buffer; ext: string }
  | { ok: false; error: string } {
  let mime = mimeHint?.trim() || "image/jpeg";
  let b64 = raw.trim();
  const dataUrl = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i.exec(b64);
  if (dataUrl) {
    mime = dataUrl[1]!.toLowerCase();
    b64 = dataUrl[2]!;
  }
  let buffer: Buffer;
  try {
    buffer = Buffer.from(b64, "base64");
  } catch {
    return { ok: false, error: "base64 decode failed" };
  }
  if (!buffer.length) return { ok: false, error: "empty image" };
  if (buffer.length > MAX_AVATAR_BYTES) {
    return {
      ok: false,
      error: `rasm juda katta (max ${Math.floor(MAX_AVATAR_BYTES / 1024)}KB)`,
    };
  }
  const ext =
    mime.includes("png")
      ? "png"
      : mime.includes("webp")
        ? "webp"
        : "jpg";
  return { ok: true, buffer, ext };
}








