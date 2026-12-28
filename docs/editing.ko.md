# DsLiner 포트폴리오 편집 안내

[English](editing.md) · **한국어** · [README](../README.ko.md) · [한국어 홈](https://dsliner.github.io/ko/)

홈에는 [content.json](../content.json)에 직접 등록한 프로젝트와 논문만 표시됩니다. GitHub 저장소 목록은 불러오지 않습니다. 이 저장소에 올린 파일은 누구나 볼 수 있으므로 공개할 자료만 커밋하세요.

## 수정할 파일

| 수정할 내용 | 파일과 항목 |
| --- | --- |
| 자기소개, 메뉴, 화면 문구, 프로젝트 소개 | [영어](../locales/en.json)와 [한국어](../locales/ko.json) 파일에서 수정합니다. 자기소개는 `intro`에 입력합니다. |
| DiskFerry 소개 페이지와 README 문구 | 언어별 JSON 파일의 `disk`와 `readme` |
| 프로젝트 순서와 링크, 논문 서지 정보 | [content.json](../content.json)의 `projects`와 `publications` |
| 페이지 생성 방식과 공통 디자인 | [render.mjs](../render.mjs), [assets/site.css](../assets/site.css), [diskferry/assets/home.css](../diskferry/assets/home.css) |
| 편집 안내 | [editing.md](editing.md)와 [editing.ko.md](editing.ko.md)를 직접 수정합니다. |

두 파일의 항목 이름과 배열 순서를 동일하게 유지합니다. 번역할 때 `{content}`, `{locale}`, `{build}`, `{main}`은 그대로 두세요.

## 페이지 생성과 배포

1. 저장소 루트에서 Node.js 18 이상으로 `node render.mjs`를 실행합니다. 별도 패키지나 API 키는 필요 없습니다.
2. [영어 홈](https://dsliner.github.io/), [DiskFerry 영어 소개](https://dsliner.github.io/diskferry/), [README.md](../README.md)와 [한국어 홈](https://dsliner.github.io/ko/), [DiskFerry 한국어 소개](https://dsliner.github.io/diskferry/ko/), [README.ko.md](../README.ko.md)를 확인합니다. 이 파일들은 실행할 때마다 덮어씁니다.
3. 좁은 화면과 넓은 화면에서 언어 전환, 프로젝트 링크, [논문 필터](https://dsliner.github.io/ko/#publications)와 아래의 기존 브리핑 주소가 제대로 동작하는지 확인합니다.
4. 수정한 원본과 생성된 HTML 및 README, 새로 추가한 파일을 함께 커밋합니다. GitHub Pages가 서버에서 별도로 빌드하지 않고 `main`의 정적 파일을 그대로 배포합니다.

## 프로젝트 추가

`projects` 배열에서 기존 항목을 복사한 뒤 이름(`name`), 폴더(`folder`), 설명(`description`)을 수정합니다. 상태(`status`)는 필요할 때만 넣습니다. 카드는 배열 순서대로 표시됩니다.

| 문구 형식 | 예시 | 용도 |
| --- | --- | --- |
| 문자열 | `"DiskFerry"` | 두 언어에서 같은 문구를 표시합니다. |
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

- `render.mjs`는 지원을 종료한 언어의 기존 주소에 리디렉션 페이지를 생성합니다. 예전 북마크를 열면 해당 주소에 따라 영어 홈이나 DiskFerry 영어 소개로 이동합니다.
- Google Play Console에서 사용하는 [개인정보 처리방침](https://dsliner.github.io/diskferry/privacy.html)과 [이용약관](https://dsliner.github.io/diskferry/terms.html) 주소는 유지합니다. 두 언어가 함께 담긴 이 문서들은 자동 생성 페이지와 별도로 관리합니다.
- DiskFerry 화면 이미지는 앱 저장소의 화면 테스트(`ScreensTest`)로 실제 앱 화면을 캡처해 만들었습니다. 화면의 파일 이름은 예시입니다.
- 모든 페이지에서 [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9)를 직접 제공합니다. [라이선스](../assets/pretendard-OFL.txt)는 SIL Open Font License 1.1입니다. 글꼴 선언은 [assets/pretendard.css](../assets/pretendard.css) 한 곳에서 관리합니다.

## 검색과 구독

- `node render.mjs`로 홈과 함께 [사이트맵](../sitemap.xml), [robots.txt](../robots.txt), [영문](../rss.xml)·[한국어](../rss.ko.xml) 연구 실적 RSS를 갱신합니다. 정적 출력도 같이 커밋하세요. 연도만 있는 자료에는 임의의 상세 발행일을 넣지 않습니다. RSS 항목은 각 논문의 서지 위치로 연결됩니다.
- 홈의 검색 제목·설명·공유 카드 대체 문구와 주제 이름은 언어 파일에서 수정합니다. 브리핑 주제와 구독 링크는 운영 사이트로 직접 연결합니다. 색인 대상에는 개인 홈과 DiskFerry의 대표 URL만 포함합니다.
- 공유 카드 2종은 `assets/profile-{en,ko}.png`입니다. 카드 문구나 디자인 변경 시에만 Playwright와 Chromium을 설치한 환경에서 `node render-cards.cjs`를 먼저 실행합니다. 기존 Chromium 실행 파일은 `CHROMIUM_PATH`로 지정할 수 있습니다. 결과를 확인하고 `node render.mjs`로 공유 이미지 버전을 갱신합니다.
- 검색 서비스에서 인증용 메타 태그를 발급받으면 [content.json](../content.json) 최상위의 선택 항목 `searchVerification`에 해당 공개 태그 이름과 값만 입력합니다. 지원하는 이름은 `google-site-verification`, `naver-site-verification`, `msvalidate.01`입니다. 계정 암호·쿠키·비공개 토큰을 넣지 마세요. 루트의 IndexNow 공개 확인 파일은 검색 서비스의 호스트 확인에 사용됩니다.
