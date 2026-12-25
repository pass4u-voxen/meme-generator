# 밈쇼츠 생성기

**바로 쓰기: https://pass4u-voxen.github.io/meme-generator/**

1. 얼굴이 따라다닐 길까지 미리 만들어 둔 밈 영상을 하나 골라요.
2. 내 사진을 넣고 얼굴 위치를 확인해요.
3. 세로 영상(1080×1920 MP4, 6~7초)이 자동으로 만들어져요. 저장하면 끝이에요.

사진과 영상은 브라우저 안에서만 쓰이고 어디로도 보내지 않아요. 최신 Chrome이나 Edge를 권해요. 내려받아 `index.html`을 두 번 눌러도 똑같이 동작해요. 내 얼굴만 넣어 주세요.

## 미리 만든 영상

| 이름 | 원본 (위키미디어 커먼즈) | 이용 조건 |
| --- | --- | --- |
| 춤추는 돼지, 비웃는 돼지 | [Le cochon danseur (1907)](https://commons.wikimedia.org/wiki/File:Le_cochon_danseur_(1907)_-_yt.webm) | 저작권 만료 |
| 대나무 먹는 판다 | [Berlin zoologisk hage 2026-04-07 mov11](https://commons.wikimedia.org/wiki/File:Berlin_zoologisk_hage_2026-04-07_mov11.webm) | CC0 |
| 옥수수 원숭이 | [Ubud monkeys 2 - eating corn](https://commons.wikimedia.org/wiki/File:Ubud_monkeys_2_-_eating_corn.webm) | CC0 |
| 간식 먹는 원숭이 | [Uluwatu monkey 3 - eating](https://commons.wikimedia.org/wiki/File:Uluwatu_monkey_3_-_eating.webm) | CC0 |
| 조르는 곰 | [2025-09-20-vdk-skt-bears-124611](https://commons.wikimedia.org/wiki/File:2025-09-20-vdk-skt-bears-124611.webm) | CC0 |
| 드러누운 젖소 | [Cow in Cantabria](https://commons.wikimedia.org/wiki/File:Cow_in_Cantabria.webm) | CC0 |
| 코앞의 아기 돼지 | [Miniature piglet](https://commons.wikimedia.org/wiki/File:Miniature_piglet.ogv) | CC0 |

## 영상 더하기

1. 편집해도 되는 영상을 `raw/`에 넣어요(저장소에는 올라가지 않아요).
2. `tools/clips.json`에 구간, 자르는 범위, 자막, 얼굴 고정점(`[초, x, y, 크기, 기울기]`)을 적어요. 고정점 사이는 추적기가 채워요.
3. `node tools/add-clip.js raw 새이름`을 실행하면 `clips/`와 `gallery.js`가 만들어져요. ffmpeg가 필요해요.

## 파일

| 파일 | 하는 일 |
| --- | --- |
| `index.html`, `style.css`, `app.js` | 화면과 전체 흐름 |
| `face.js`, `models.js` | 얼굴 찾기와 오려내기 |
| `clip.js` | 영상에 얼굴 붙이기, 움직임 추적 |
| `clips/`, `gallery.js`, `tools/` | 미리 만든 영상과 만드는 도구 |
| `scenes.js`, `fresh.js` | 만화 장면 |
| `sound.js`, `export.js`, `local.js` | 효과음, 영상 만들기, 저장 |
| `bundle.js` | HTML 한 파일로 묶기 |
| `vendor/` | 라이브러리와 글꼴, 이용 조건(`LICENSES.txt`) |
