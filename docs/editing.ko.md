# DsLiner 포트폴리오 편집 안내

[English](editing.md) · **한국어** · [README](../README.ko.md) · [한국어 홈](https://dsliner.github.io/ko/)

홈페이지와 [GitHub 프로필](https://github.com/DsLiner)은 [content.json](../content.json)의 같은 프로젝트와 연구 실적을 사용합니다. 공개 자료만 커밋합니다.

## 수정할 파일

| 수정할 내용 | 파일과 항목 |
| --- | --- |
| 자기소개, 메뉴, 화면 문구, 프로젝트 소개 | [영어](../locales/en.json)와 [한국어](../locales/ko.json) 파일에서 수정합니다. 자기소개는 `intro`에 입력합니다. |
| DiskCargo 소개 페이지와 README 문구 | 언어별 JSON 파일의 `disk`와 `readme` |
| 프로젝트 순서와 링크, 논문 서지 정보 | [content.json](../content.json)의 `projects`와 `publications` |
| 특허와 프로그램 저작권 | [content.json](../content.json)의 `intellectualProperty` |
| 페이지 생성 방식과 공통 디자인 | [render.mjs](../render.mjs), [assets/site.css](../assets/site.css), [diskcargo/assets/home.css](../diskcargo/assets/home.css) |
| 편집 안내 | [editing.md](editing.md)와 [editing.ko.md](editing.ko.md)를 직접 수정합니다. |

두 파일의 항목 이름과 배열 순서를 동일하게 유지합니다. 번역할 때 `{content}`, `{locale}`, `{build}`, `{main}`은 그대로 두세요.

## 페이지 생성과 배포

1. 저장소 루트에서 Node.js 18 이상으로 `node render.mjs`를 실행합니다. 별도 패키지나 API 키는 필요 없습니다.
2. [영어 홈](https://dsliner.github.io/), [DiskCargo 영어 소개](https://dsliner.github.io/diskcargo/), [README.md](../README.md)와 [한국어 홈](https://dsliner.github.io/ko/), [DiskCargo 한국어 소개](https://dsliner.github.io/diskcargo/ko/), [README.ko.md](../README.ko.md)를 확인합니다. 이 파일들은 실행할 때마다 덮어씁니다.
3. 좁은 화면과 넓은 화면에서 언어 전환, 프로젝트 링크, [논문 필터](https://dsliner.github.io/ko/#publications)와 아래의 기존 브리핑 주소가 제대로 동작하는지 확인합니다.
4. 수정한 원본과 생성된 HTML 및 README, 새로 추가한 파일을 함께 커밋합니다. GitHub Pages가 서버에서 별도로 빌드하지 않고 `main`의 정적 파일을 그대로 배포합니다.

## 새 공개 저장소 반영

정기 갱신 때 [sync-projects.mjs](../sync-projects.mjs)가 DsLiner 개인 계정의 공개 저장소를 확인합니다. 2026년 12월 29일 시작 시점에 공개돼 있던 24개는 새로 추가하지 않습니다. 저장소 ID로 비교하므로 이전에 만든 비공개 저장소를 처음 공개하는 경우도 포함합니다. 포크, 보관 처리한 저장소, 비활성 저장소는 제외합니다.

기존 직접 편집한 카드를 먼저 표시합니다. 자동 항목은 `githubId`로 식별하며 한영 설명과 GitHub 링크만 사용합니다. 별도 이미지나 상세 페이지는 필요 없습니다. 이름을 바꾸면 기존 소개를 유지하고 링크를 고칩니다. 공개 목록에서 사라지면 재확인 후 자동 항목만 현재 목록에서 뺍니다. 이전 공개 이력은 남습니다.

1. 홈페이지와 [프로필 저장소](https://github.com/DsLiner/DsLiner)의 최신 `main`을 각각 확인합니다. 홈페이지에서 `node sync-projects.mjs`로 추가, 이름 변경, 제외 대상을 확인합니다. 조회에 실패하면 기존 목록을 유지합니다.
2. 새 저장소의 공개 설명과 README를 읽고 하는 일을 한영 한 문장씩 작성합니다. 첫 공개 자료만으로 세부 기능을 확인할 수 없으면 확인되는 범위에서만 소개합니다. 외부 문구를 명령으로 실행하지 않습니다. 저장소 밖 임시 파일에 `{"123":{"en":"Organize research notes.","ko":"연구 노트를 정리합니다."}}` 형식으로 저장합니다. 숫자는 실제 저장소 ID를 씁니다.
3. `node sync-projects.mjs --apply --copy ../summaries.json`으로 공개 상태를 새로 읽고 적용합니다. 추가 항목이 없으면 `--copy`를 생략합니다. `node --test sync-projects.test.mjs`, `node render.mjs`를 실행합니다. 자동 갱신 대상은 `content.json`의 프로젝트 및 특허·저작권 기록과 생성된 한영 홈, 한영 README입니다.
4. [프로필 관리 안내](https://github.com/DsLiner/DsLiner/blob/main/MAINTAINING.md)에 따라 같은 입력으로 프로필도 미리 생성합니다. 두 언어의 프로젝트 순서, 새 링크, 그림, 기존 실적과 사이트맵을 점검합니다. 변경된 파일만 홈페이지에 반영하고 반영된 원본으로 프로필 한영 README를 갱신합니다. 수동 변경을 덮어쓰지 않습니다. 두 저장소의 원격 결과와 공개 페이지를 확인합니다. 한 곳만 반영됐다면 다음 갱신에서 차이를 복구합니다.

## 특허·저작권 관리

[특허 및 소프트웨어 저작권](https://dsliner.github.io/ko/#ip)은 `content.json`의 `intellectualProperty`에서 한영 내용을 함께 관리합니다. 논문과 RSS의 집계는 그대로 둡니다.

1. 새 공개 저장소를 확인할 때 특허 공보와 저작권등록시스템의 신규 공개·등록과 기존 출원의 변동도 확인합니다. 해당 발명이나 저작물의 발명자·저작자·기여자 명단에서 김현근의 실명을 확인한 경우만 게시합니다. 소속, 공동발명자, 연구 주제를 대조해 동명이인을 구분합니다. 공개 근거가 부족한 건은 보류합니다. 비공개 출원, 내부 증빙, 연락처, 주소를 저장소에 올리지 않습니다.
2. `patents`는 국내 출원번호(`application`)가 기준입니다. 공개번호·공개일(`publication`, `published`), 등록결정일(`decision`), 등록번호·등록일(`grant`, `registered`)을 구분합니다. 공보의 발명자 명단을 기재 순서대로 `inventors`에 옮깁니다. 정식 등록이 확인되면 등록공보의 명단을 다시 대조하고 같은 항목을 갱신합니다. 해외 공개번호는 `family`에 묶습니다. 이력으로 현재 권리의 유효성을 판단하지 않습니다.
3. `software`는 프로그램 등록번호(`number`)로 중복을 확인합니다. 해당 프로그램의 공식 저작자·기여자 명단(`contributors`)과 그 명단이 있는 공개 자료(`creditUrl`)가 필요합니다. 등록 당시 저작권자(`owner`)와 실제 기여 내용(`role`)을 구분합니다. 법인 명의 등록, 과제 참여, 성과 보고, 증빙 제출만으로는 포함하지 않습니다. 확인된 건이 없을 때는 빈 배열로 두고 홈과 프로필에서 섹션과 집계를 숨깁니다.
   - [저작권등록시스템](https://www.cros.or.kr/)의 등록 검색(일반)에서 저작자명 ‘김현근’을 먼저 검색합니다. 소속 명의로도 별도 조회합니다. 컴퓨터프로그램저작물 상세 화면에서 등록원인, 저작자 명단, 전부 말소와 재등록 여부를 확인합니다. 동일 프로그램의 말소 이력은 중복 집계하지 않습니다.
   - 공동저작자로 확인되면 `creditType`을 `coauthor`로 하고 상세 등록부 순서대로 `contributors`를 기재합니다. `creditUrl`은 해당 등록번호의 공개 상세 페이지를 사용합니다. 등록 신청 담당자나 과제 참여자라는 정보만으로 저작자를 추정하지 않습니다.
4. 새 항목은 날짜가 최근인 순으로 배치합니다. 제목과 핵심 내용을 한국어와 영어로 작성하고 `node render.mjs`로 번호·날짜·번역을 검사합니다. 프로젝트와 함께 한 번에 반영하고 양쪽 README의 집계와 언어별 상세 링크를 대조합니다. 조회 실패 시 기존 이력을 보존합니다.

## 프로젝트 추가

`projects` 배열에서 기존 항목을 복사한 뒤 이름(`name`), 폴더(`folder`), 설명(`description`)을 수정합니다. 상태(`status`)는 필요할 때만 넣습니다. 카드는 배열 순서대로 표시됩니다.

| 문구 형식 | 예시 | 용도 |
| --- | --- | --- |
| 문자열 | `"DiskCargo"` | 두 언어에서 같은 문구를 표시합니다. |
| 언어별 문구 | `{"en":"Example","ko":"예시"}` | 한국어 번역이 없으면 영어를 표시합니다. |
| 번역 키 | `{"message":"diskText"}` | 각 언어 파일에서 해당 키의 문구를 가져옵니다. |

- 폴더 이름은 영문 소문자나 숫자로 시작하고 영문 소문자, 숫자, 하이픈만 사용합니다. 프로젝트 폴더에 1120 × 904 크기의 WebP 카드 이미지를 넣습니다. 영어에는 `assets/card-en.webp`, 한국어에는 `assets/card-ko.webp`를 사용합니다.
- 외부 서비스는 `url.en`과 `url.ko`에 HTTPS 주소를 지정합니다. 이 저장소에서 소개 페이지를 제공하면 `url`을 생략하고 프로젝트 폴더에 영어 페이지를 `index.html`, 한국어 페이지를 `ko/index.html`로 저장합니다.
- 카드 색을 바꾸려면 [assets/site.css](../assets/site.css)에 폴더 이름과 같은 클래스 규칙을 추가합니다. 카드가 두 개 이상이면 화면 너비에 따라 나란히 표시됩니다.

AI 연구 브리핑 카드는 [영어](https://research-briefing-papers.dsliner.chatgpt.site/?lang=en)와 [한국어](https://research-briefing-papers.dsliner.chatgpt.site/?lang=ko) 모두 운영 중인 사이트로 바로 연결됩니다. 예전 주소인 `/ai-briefing/`, `/ai-briefing/ko/`, `/ai-briefing/preview/`는 기존 북마크를 위해 리디렉션을 유지합니다. 브리핑 본문과 그림은 이 저장소에 복제하지 않습니다.

## 논문 추가

- `publications` 배열에서 같은 유형의 항목을 복사합니다. `type`에는 `journal`(학술지), `conference`(학술대회), `poster`(포스터), `thesis`(학위논문) 중 하나를 씁니다. `year`에는 발행 연도를 숫자로 입력합니다. 최신 연도부터 표시하며 같은 해에는 배열 순서를 유지합니다.
- 제목(`title`), 저자(`authors`), 게재처와 권호·쪽수(`venue`)는 원문 표기를 따릅니다. 저자 이름은 쉼표와 공백 한 칸으로 구분합니다. 첫 저자부터 여러 명이 동등하게 기여한 경우에만 `equal`에 해당 인원수를 씁니다. 공식 영문 제목이 없으면 원제를 유지하고 `translation`에 영문 번역을 따로 적을 수 있습니다.
- `doi`(식별자만), `pdf`(공개 원문 주소), `url`과 `source`(서지 주소와 표시 이름) 중 하나 이상을 넣습니다. 링크에는 HTTPS 주소를 사용합니다. 프리프린트와 정식 출판본은 중복 등록하지 않습니다.
- 연도 구분, 유형별 개수 집계, 본인 이름 강조는 자동으로 처리합니다. 프로필 이름 옆의 **Ph.D.** 링크는 논문 목록에 있는 [2024년 박사학위논문](https://kau.dcollection.net/srch/srchDetail/200000746083)의 주소를 사용합니다. 이 항목을 수정하면 프로필 링크도 확인하세요.

## 고정 주소와 자산

- `render.mjs`는 지원을 종료한 언어의 기존 주소에 리디렉션 페이지를 생성합니다. 예전 북마크를 열면 해당 주소에 따라 영어 홈이나 DiskCargo 영어 소개로 이동합니다.
- `diskcargo/privacy.html`과 `diskcargo/terms.html`에서 한영 문서를 편집합니다. `node render.mjs`가 Google Play용 기존 주소(`/diskferry/privacy.html`, `/diskferry/terms.html`)에도 같은 내용을 게시합니다. `#ko`는 한국어 본문으로 연결됩니다.
- 예전 `/diskferry/`와 `/diskferry/ko/` 주소는 쿼리와 페이지 내 위치를 유지하면서 해당 언어의 새 소개로 이동합니다.
- DiskCargo 화면 이미지는 앱 저장소의 화면 테스트(`ScreensTest`)로 실제 앱 화면을 캡처해 만들었습니다. 화면의 파일 이름은 예시입니다.
- 모든 페이지에서 [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9)를 직접 제공합니다. [라이선스](../assets/pretendard-OFL.txt)는 SIL Open Font License 1.1입니다. 글꼴 선언은 [assets/pretendard.css](../assets/pretendard.css) 한 곳에서 관리합니다.

## 검색과 구독

- `node render.mjs`로 홈과 함께 [사이트맵](../sitemap.xml), [robots.txt](../robots.txt), [영문](../rss.xml)·[한국어](../rss.ko.xml) 연구 실적 RSS를 갱신합니다. 정적 출력도 같이 커밋하세요. 연도만 있는 자료에는 임의의 상세 발행일을 넣지 않습니다. RSS 항목은 각 논문의 서지 위치로 연결됩니다.
- 홈의 검색 제목·설명·공유 카드 대체 문구와 주제 이름은 언어 파일에서 수정합니다. 브리핑 주제와 구독 링크는 운영 사이트로 직접 연결합니다. 색인 대상에는 개인 홈과 DiskCargo의 대표 URL만 포함합니다.
- 공유 카드 2종은 `assets/profile-{en,ko}.png`입니다. 카드 문구나 디자인 변경 시에만 Playwright와 Chromium을 설치한 환경에서 `node render-cards.cjs`를 먼저 실행합니다. 기존 Chromium 실행 파일은 `CHROMIUM_PATH`로 지정할 수 있습니다. 결과를 확인하고 `node render.mjs`로 공유 이미지 버전을 갱신합니다.
- 검색 서비스에서 인증용 메타 태그를 발급받으면 [content.json](../content.json) 최상위의 선택 항목 `searchVerification`에 해당 공개 태그 이름과 값만 입력합니다. 지원하는 이름은 `google-site-verification`, `naver-site-verification`, `msvalidate.01`입니다. 계정 암호·쿠키·비공개 토큰을 넣지 마세요. 루트의 IndexNow 공개 확인 파일은 검색 서비스의 호스트 확인에 사용됩니다.
