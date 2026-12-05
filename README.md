# 똑똑한국사 게임페이지

한우리 안산단원지부 똑똑 한국사 수업용 게임 페이지예요.

- 첫 화면(`index.html`): 한국사·세계사 고르기
- 한국사 단원 목록: `korea/`
- 1단원 우리 역사의 시작: `unit1/`
- 2단원 삼국에서 남북국으로: `unit2/`
- 3단원 후삼국에서 고려로: `unit3/`
- 4단원 우리 역사 되돌아보기(1~3단원 복습): `unit4/`
- 2권 1차시 고려 후기: `book2/unit1/`
- 2권 2차시 조선 전기: `book2/unit2/`
- 2권 3차시 조선 후기: `book2/unit3/`
- 2권 4차시 되돌아보기: `book2/unit4/`
- 3권 1차시 개항기: `book3/unit1/`
- 3권 2차시 일제 강점기: `book3/unit2/`
- 3권 3차시 현대: `book3/unit3/`
- 3권 4차시 되돌아보기: `book3/unit4/`

## 세계사 통사 · 누리와 떠나는 세계사 여행 (`world/`)

- 여행 지도(단원 고르기): `world/`
- 1호 1~4단원: `world/b1u1/` ~ `world/b1u4/`
- 2호 1~4단원: `world/b2u1/` ~ `world/b2u4/`
- 3호 1~4단원: `world/b3u1/` ~ `world/b3u4/`
- 문제는 `world/data.js` 한 파일에 모여 있어요(단원마다 10문제). 게임 동작은 `world/engine.js`, 모양은 `world/style.css`.
- 캐릭터 그림: `world/img/` (단원별 의상 `b1u1.jpg` …, 기본 `base.jpg`, 완주 화면 `friends.jpg`)

## 중등 세계사 실전 퀴즈 (`middle-world/`)

- 중학교 역사①(미래엔, 2022 개정) 7개 대단원 · 21개 중단원
- 문제는 `middle-world/data.enc.js`에 비밀번호로 잠겨 있어요(중단원마다 기본 개념 → 자료·연표 → 도전·서술형, 핵심 카드)
- 중등 한국사 퀴즈(`middle/`)와 같은 방식: 진도 자동 저장(휴대폰), 진도 사진 만들기, 오답 노트
- 첫 화면 오른쪽 아래 작은 글씨 ‘중등 세계사’로 들어가요.

## 중등 퀴즈 비밀번호 (`middle/`, `middle-world/`)

- 첫 화면 오른쪽 아래 작은 글씨 ‘중등 한국사 · 중등 세계사’로 들어가고, 비밀번호를 넣어야 문제가 열려요. 한 번 연 휴대폰은 다시 묻지 않아요.
- 문제 파일은 `data.enc.js`에 암호화되어 있어요(어휘 퀴즈 한자 페이지와 같은 방식).
- 문제를 고칠 때: `node scripts/lock-middle.mjs unlock middle-world <비밀번호>` → `data/` 폴더에서 고치기 → `node scripts/lock-middle.mjs lock middle-world <비밀번호>` (풀린 `data/`는 저장소에 올라가지 않아요)
