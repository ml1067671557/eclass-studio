# 璇捐剦 KEMAI 路 宸ョ▼楠ㄦ灦

> 鎶€鏈熀绾匡細Java 17 + Spring Boot 4.1.3 + Sa-Token + MyBatis-Plus + PostgreSQL + Redis + MinIO + Knife4j
> 鍓嶇锛歏ue 3 + TypeScript + Vite + Element Plus
> 鐗堟湰鐭╅樀锛歔../wiki/10-鐗堟湰鐭╅樀涓庝緷璧栨竻鍗?md](../wiki/10-鐗堟湰鐭╅樀涓庝緷璧栨竻鍗?md)

## 鐩綍

    kemai/
      server/              Spring Boot 4.1.3
      web/                 Vue 3 + TypeScript
      deploy/              Docker Compose / Jenkinsfile
      .env.example         鐜鍙橀噺鏍蜂緥

## 宸插寘鍚?
- Maven 鐖?POM 閿佸畾鍏ㄩ儴鍚庣鐗堟湰銆?- Sa-Token 鐧诲綍銆?auth/me銆侀€€鍑恒€佽鑹叉帴鍙ｃ€?- MyBatis-Plus + PostgreSQL + Flyway锛圴1鈥揤17锛氳处鍙?鍐呭/瀛︿範/浠诲姟鎶ュ憡/棰樺瀷/浼氳瘽棰樼洰/鏃堕棿杞?骞寸骇涓庢祴楠?娴嬮獙璁剧疆/浠诲姟閫氱煡/鍐呭鎵╁厖/棰樺簱娌荤悊/瀹℃牳/鍛ㄦ姤鍒嗕韩/鍛ㄧ洰鏍囦笌璁查/璇曞嵎涓庨搴撴墿鍏咃級銆?- 鍒濆绠＄悊鍛樿嚜鍔ㄥ垱寤猴細admin / Admin@123456銆?- Knife4j 鏂囨。锛?doc.html銆?- MinIO 瀹㈡埛绔笌绉佹湁 Bucket 鍒濆鍖栨帴鍙ｃ€?- Vue 3 鐧诲綍椤点€佽鑹茶矾鐢便€丄ppShell锛涚鐞嗗憳璐﹀彿/娴嬮獙璁剧疆/鏂囦欢銆佸闀垮瀛?鍛ㄦ姤銆佸鐢熶粖鏃?鐭ヨ瘑鐐?鏃堕棿杞?鍦板浘/娴嬮獙/閿欓銆?- Element Plus 宸叉帴鍏ワ紝绠＄悊绔粍浠舵寜闇€浣跨敤銆?- Docker Compose锛歅ostgreSQL銆丷edis銆丮inIO銆乻erver銆亀eb銆?- Jenkins Pipeline 楠ㄦ灦銆?
## 鏈湴鍚姩

### 1. 鍚庣

闇€瑕?JDK 17銆丮aven 3.9+銆丳ostgreSQL銆丷edis銆丮inIO銆?
    cd kemai/server
    mvn spring-boot:run

鐜鍙橀噺鎸夐渶璁剧疆锛?
    DB_URL=jdbc:postgresql://localhost:5432/kemai
    DB_USERNAME=kemai
    DB_PASSWORD=kemai_dev
    REDIS_HOST=localhost
    REDIS_PORT=6379
    MINIO_ENDPOINT=http://localhost:9000
    MINIO_ACCESS_KEY=kemai
    MINIO_SECRET_KEY=kemai_minio_dev
    MINIO_BUCKET=kemai-private

棣栨鍚姩 Flyway 寤鸿〃锛屽苟鍒涘缓鍒濆绠＄悊鍛橈細

    admin / Admin@123456

鏈湴杩樹細鍒涘缓婕旂ず璐﹀彿锛圫EED_DEMO_DATA=true锛夛細

- 瀛︾敓锛歭injianxia / Student@123456
- 瀛︾敓锛歭injianqiu / Student@123456
- 瀹堕暱锛歭inmama / Parent@123456
- 瀹堕暱锛歭inbaba / Parent@123456
- 婕旂ず鐝骇锛氫竷骞寸骇锛?锛夌彮銆佷簲骞寸骇锛?锛夌彮銆佸叓骞寸骇锛?锛夌彮
- 婕旂ず缁戝畾锛氭灄濡堝/鏋楃埜鐖?鈫?鏋楄澶忥紝鏋楀濡?鈫?鏋楄绉?- 婕旂ず鍐呭锛? 涓煡璇嗙偣銆? 閬撻锛堝崟閫?澶氶€?鍒ゆ柇/鏉愭枡棰橈級銆? 寮犳贝浜湴鍥俱€? 涓湴鍥捐妭鐐?
鐢熶骇鐜璇疯缃細

    SEED_ADMIN=false
    SEED_DEMO_DATA=false
    SEED_DEMO_CONTENT=false
    INITIAL_ADMIN_PASSWORD=<涓€娆℃€у己瀵嗙爜>

棣栨鐧诲綍鍚庣珛鍗充慨鏀瑰瘑鐮併€?
### 2. 鍓嶇

    cd kemai/web
    pnpm install
    pnpm dev

寮€鍙戝湴鍧€锛歨ttp://localhost:5173

Vite base 涓?`/kemai/`锛屾湰鍦版墦寮€ http://localhost:5173/kemai/锛沄ite 宸叉妸 `/kemai/api` 浠ｇ悊鍒?http://localhost:8080銆?
### 3. Docker Compose

鏈湴寮€鍙戯細

    cd kemai/deploy
    docker compose up -d --build

璁块棶锛?
- Web: http://localhost/
- API: http://localhost:8080/api/v1/auth/health
- Knife4j: http://localhost:8080/doc.html
- MinIO Console: http://localhost:9001

闃块噷浜戞湇鍔″櫒锛堟寮忓叆鍙ｏ級锛?
    http://8.136.243.195/kemai/

鏈嶅姟鍣ㄤ娇鐢?`/opt/kemai/docker-compose.yml`锛屽瘑鐮佷粠 `/opt/kemai/.env` 娉ㄥ叆锛涜缁嗚鏄庤 [deploy/README](deploy/README.md)銆?
## 楠屾敹椤哄簭

1. 鍚庣 mvn clean verify 閫氳繃銆?2. PostgreSQL 杩炴帴鎴愬姛锛孎lyway 鎵ц V1鈥揤6銆?3. Redis 鍚姩锛孲a-Token 鐧诲綍鎴愬姛銆?4. 鍒濆绠＄悊鍛樺彲鐧诲綍銆?5. /api/v1/auth/me 杩斿洖褰撳墠鐢ㄦ埛銆?6. /doc.html 鍙墦寮€銆?7. /api/v1/files/ping 鑳藉垱寤?MinIO Bucket銆?8. 鍓嶇 pnpm build 閫氳繃銆?9. 鍓嶇鐧诲綍鍚庢寜瑙掕壊杩涘叆瀵瑰簲璺緞銆?10. 閫€鍑虹櫥褰曞悗鍥炲埌 /login銆?
## 宸查獙璇?
- 鍚庣 `mvn package` 閫氳繃锛? 涓祴璇曪紝1 涓?Testcontainers 娴嬭瘯鍥犳湰鏈烘棤 Docker 璺宠繃銆?- Flyway 鍦?PostgreSQL 16 绌哄簱鎵ц V1鈥揤5 鎴愬姛锛沄6 鍦ㄩ樋閲屼簯 PostgreSQL 16 瀹炰緥鎵ц鎴愬姛銆?- 鍒濆绠＄悊鍛樼櫥褰曟垚鍔燂紱婕旂ず璐﹀彿銆佺彮绾с€佺粦瀹氥€侀鐩€佺煡璇嗙偣銆佸湴鍥惧垱寤烘垚鍔熴€?- 婕旂ず鏁版嵁鍒涘缓鎴愬姛锛? 涓处鍙枫€? 涓彮绾с€? 鏉＄粦瀹氾紙鏋楀濡?鏋楃埜鐖?鈫?鏋楄澶忥紝鏋楀濡?鈫?鏋楄绉嬶紝闄堝濡?鈫?闄堜竴璇猴級銆?- 璐﹀彿鍩?API 宸插疄鐜板苟閫氳繃 3 涓崟鍏冩祴璇曪細鐧诲綍璐﹀彿鍐茬獊銆佸鍚嶇櫥褰曞啿绐併€侀噸澶嶇粦瀹氬啿绐併€?- 瀹堕暱瀛╁瓙 API 閫氳繃 1 涓崟鍏冩祴璇曪細褰掓。瀛╁瓙浠嶅瀹堕暱鍙銆?- 鍛ㄦ姤鏉冮檺閫氳繃 1 涓崟鍏冩祴璇曪細鏈粦瀹氬闀夸笉鑳借鍙栧瀛愬懆鎶ャ€?- Testcontainers HTTP 闆嗘垚娴嬭瘯宸插姞鍏ワ紙鐧诲綍 鈫?寮€鍙?鈫?缁戝畾 鈫?褰掓。锛夛紝浣嗘湰鏈烘病鏈?Docker锛屾祴璇曡璺宠繃銆?- 鐧诲綍杩斿洖 HttpOnly Cookie `KEMAI_SESSION`锛沗/auth/me` 鍙鍙栧綋鍓嶇敤鎴枫€?- `/api/v1/auth/health` 杩斿洖 UP锛沗/actuator/health` 涓?UP銆?- Knife4j `/doc.html` 杩斿洖 200銆?- 鍓嶇 `pnpm build` 閫氳繃锛涚櫥褰曞悗杩涘叆 `/admin/users`锛岄€€鍑哄洖 `/login`銆?- Docker Compose 涓?Jenkinsfile 宸茬敓鎴愶紱闃块噷浜戞湇鍔″櫒 Docker 宸查獙璇侊紝server + PostgreSQL + Redis + web 宸茶繍琛屻€?- 鏈嶅姟鍣ㄧ E2E锛氱鐞嗗憳鐧诲綍/璐﹀彿/缁戝畾/褰掓。銆佸闀垮瀛?鍛ㄦ姤銆佸鐢熶粖鏃?缁冧範/绛旈/缁撶畻鍧?200銆?
## 璐﹀彿鍩?API

- GET /api/v1/admin/users锛氬垎椤点€佽鑹?鐘舵€?鍏抽敭璇?- GET /api/v1/admin/users/{id}锛氱敤鎴疯鎯?- POST /api/v1/admin/users锛氬垱寤哄鐢?瀹堕暱锛涚櫥褰曡处鍙峰敮涓€
- POST /api/v1/admin/users/{id}/disable|enable|archive|unarchive锛氱姸鎬佹祦杞?- POST /api/v1/admin/users/{id}/reset-password锛氶噸缃瘑鐮?- GET /api/v1/admin/bindings锛氱粦瀹氬垪琛?- POST /api/v1/admin/bindings锛氭柊澧炵粦瀹氾紱閲嶅缁戝畾杩斿洖 409
- DELETE /api/v1/admin/bindings/{id}锛氳В闄ょ粦瀹?- GET /api/v1/admin/classes锛氱彮绾у垪琛?- GET /api/v1/parent/children锛氬闀垮瀛愬垪琛紙鍖呭惈宸插綊妗ｅ瀛愮殑鍘嗗彶鍙鐘舵€侊級
- GET /api/v1/parent/children/{childId}/report锛氫笂涓€鍛ㄥ懆鎶ワ紱蹇収缂哄け鏃舵寜闇€鐢熸垚
- GET /api/v1/student/today锛氫粖鏃ュ涔犳瑙堜笌鎺ㄨ崘棰?- POST /api/v1/student/sessions锛氬紑濮嬬粌涔?- POST /api/v1/student/sessions/{id}/answers锛氭彁浜や竴棰?- POST /api/v1/student/sessions/{id}/complete锛氱粨绠?
绠＄悊鍛樻帴鍙ｉ渶瑕?ADMIN 瑙掕壊锛涘闀挎帴鍙ｉ渶瑕?PARENT 瑙掕壊锛涙瘡娆?/api/** 璇锋眰浼氭牎楠岃处鍙风姸鎬侊紝鍋滅敤/褰掓。璐﹀彿浼氳韪笅绾裤€?
鍓嶇宸叉帴锛?
- admin/users 鈫?AdminUsersView锛氳处鍙峰垪琛ㄣ€佸紑鍙枫€佺粦瀹氥€佸仠鐢?褰掓。銆侀噸缃瘑鐮?- parent/home 鈫?ParentHomeView锛氬瀛愬崱鐗囥€佸綊妗ｇ姸鎬併€佸叧绯?- parent/report 鈫?ParentReportView锛氫竴鍛ㄧ畝鎶ャ€佹暟鎹崱銆佽瘖鏂€侀櫔瀛﹀缓璁?- student/today 鈫?StudentTodayView锛氫粖鏃ュ涔犮€佸紑濮嬬粌涔犮€佷綔绛斿弽棣堛€佺粨绠?
## 褰撳墠杈圭晫

- 鍙仛宸ョ▼楠ㄦ灦锛氱櫥褰曘€侀壌鏉冦€佸仴搴锋鏌ャ€佹枃浠惰繛閫氥€佽鑹茶矾鐢便€?- 瀛︾敓/瀹堕暱/绠＄悊鍛樹笟鍔￠〉闈㈣繕鏄崰浣嶃€?- 娌℃湁瀹炵幇寮€鍙枫€佺粦瀹氥€佸綊妗ｃ€佺粌涔犮€佸懆鎶ャ€?- 娌℃湁瀹炵幇 CSRF Token銆佸璁″垏闈€侀檺娴侊紱杩欎簺鍦ㄤ笅涓€姝ヨˉ銆?- 鍒濆绠＄悊鍛樺瘑鐮佷粎鐢ㄤ簬鏈湴寮€鍙戯紝閮ㄧ讲鍚庡繀椤讳慨鏀广€?
## 涓嬩竴姝?
1. 瀹屾垚绠＄悊鍛樺紑鍙枫€佸闀跨粦瀹氥€佸鐢熷綊妗?API銆?2. 琛ョ粺涓€瀹¤涓庢搷浣滄棩蹇椼€?3. 琛?CSRF銆佺櫥褰曢檺娴併€佸瘑鐮佷慨鏀广€?4. 鎶婂師鍨嬩腑鐨勫鐢?瀹堕暱/绠＄悊鍛橀〉闈㈣縼绉诲埌 web/銆?5. 鎸?[../wiki/08-鏁版嵁妯″瀷涓庢帴鍙ｈ崏妗?md](../wiki/08-鏁版嵁妯″瀷涓庢帴鍙ｈ崏妗?md) 鎵╄〃銆?

