# DsLiner.github.io

[영문 홈](https://dsliner.github.io/) · [한국어 홈](https://dsliner.github.io/ko/) · [논문](https://dsliner.github.io/ko/#publications)

소개와 공개 프로젝트, 논문 목록은 [content.json](content.json)에서 관리합니다. GitHub 저장소 목록을 불러오지 않습니다. 여기에 직접 적은 내용만 양쪽 홈에 표시됩니다. 이 저장소에 올린 파일은 공개되므로 공개할 정보만 넣습니다.

## 목록 수정

1. `content.json`에서 소개(`intro`), 프로젝트(`projects`), 논문(`publications`)을 수정합니다. 언어별 문구는 `en`과 `ko`를 함께 입력하고, 두 언어가 같으면 문자열 하나로 씁니다.
2. 저장소 루트에서 Node.js 18 이상으로 `node render.mjs`를 실행합니다. 별도 패키지는 필요 없습니다.
3. 영문·한국어 홈과 `ai-briefing/`의 두 소개 페이지를 브라우저에서 확인합니다. 네 파일은 생성 결과이므로 직접 고치면 다음 실행 때 수정 내용이 사라집니다.
4. 수정한 데이터와 생성된 HTML 네 개, 추가한 파일을 함께 커밋합니다. GitHub Pages가 `main`의 정적 파일을 그대로 배포합니다. 서버 쪽 빌드나 API 키는 필요 없습니다.

## 프로젝트 추가

- `projects` 배열에 기존 항목을 복사해 이름(`name`), 폴더(`folder`), 설명(`description`)과 선택 사항인 상태(`status`)를 바꿉니다. 배열 순서가 표시 순서입니다.
- 폴더 이름은 영문 소문자, 숫자, 하이픈을 사용합니다. 그 안에 `index.html`, `ko/index.html`, `assets/card-en.webp`, `assets/card-ko.webp`(1120×904)를 둡니다. 프로젝트마다 자체 파일을 사용합니다.
- 카드 색을 바꾸려면 `assets/site.css`에 폴더 이름과 같은 클래스 규칙을 추가합니다. 카드가 2개 이상이면 화면 너비에 따라 나란히 표시됩니다.

AI 브리핑 소개는 `ai-briefing/template.html`의 공통 구조에 `ai-briefing/messages.json`의 영문·한국어 문구를 넣어 생성합니다.

## 논문 추가

- `publications` 배열에서 같은 유형의 항목을 복사합니다. `year`는 발행 연도, `type`은 `journal`(학술지), `conference`(학술대회), `poster`(포스터), `thesis`(학위논문) 중 하나입니다. 연도는 내림차순으로 정렬하며 같은 해에는 배열 순서를 유지합니다.
- 제목(`title`), 저자(`authors`, 쉼표 뒤 공백으로 구분), 게재처와 권호·쪽수(`venue`)는 원문 표기를 따릅니다. 동등 기여자가 앞에서부터 여러 명일 때만 `equal`에 인원수를 씁니다. 공식 영문 제목이 없을 때는 원제를 유지하고 `translation`에 영문 번역을 별도로 적을 수 있습니다.
- `doi`(식별자만), `pdf`(공개 원문 주소), `url`과 `source`(서지 주소와 표시 이름) 중 하나 이상을 넣습니다. 프리프린트와 정식 출판본은 중복 등록하지 않습니다. 연도 구분, 유형별 개수, 본인 이름 강조는 자동으로 처리합니다.

## 고정 주소와 자산

- [DiskFerry 소개](https://dsliner.github.io/diskferry/) · [한국어 소개](https://dsliner.github.io/diskferry/ko/)
- `/diskferry/privacy.html`과 `/diskferry/terms.html`은 Play Console에서 사용하는 고정 주소입니다.
- DiskFerry 화면 이미지는 앱 저장소의 화면 테스트(`ScreensTest`)로 실제 앱 화면을 뽑아 만들었습니다. 파일 이름은 예시입니다.
- 모든 페이지에서 [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9)를 직접 제공합니다. [라이선스](assets/pretendard-OFL.txt)는 SIL Open Font License 1.1입니다. 글꼴 선언은 `assets/pretendard.css` 한 곳에서 관리합니다.
