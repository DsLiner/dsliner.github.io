# DsLiner.github.io

https://dsliner.github.io 에 올라가는 사이트입니다. `main`에 올리면 GitHub Pages가 바로 공개합니다. 빌드 과정은 없습니다.

| 주소 | 파일 |
|---|---|
| `/`, `/ko/` | 프로젝트 목록 (영어, 한국어) |
| `/diskferry/`, `/diskferry/ko/` | DiskFerry 소개 |
| `/diskferry/privacy.html`, `/diskferry/terms.html` | DiskFerry 개인정보 처리방침, 서비스 약관 (Play Console에 넣는 주소이므로 옮기지 않기) |

## 프로젝트 더하기

1. `프로젝트이름/` 폴더를 만들고 페이지와 이미지를 모두 그 안에 넣습니다. 다른 프로젝트의 파일은 쓰지 않습니다.
2. `index.html`과 `ko/index.html`의 `<ul class="projects">`에 `<li>` 하나를 더합니다. 카드가 두 개부터는 나란히 놓입니다.
3. 카드 그림은 `프로젝트이름/assets/card-en.webp`, `card-ko.webp`(1120×904)에 두고, 카드의 색은 `assets/site.css`에 `.프로젝트이름` 규칙으로 더합니다(`.diskferry` 참고).

글꼴 파일(`wanted-sans-*.woff2`)에는 지금 쓰인 글자만 들어 있습니다. 새 글자를 쓰면 그 글자만 기기의 기본 글꼴로 나오므로, 문구를 바꾼 뒤에는 글꼴을 다시 만드세요.
DiskFerry 화면 이미지는 앱 저장소의 화면 테스트(`ScreensTest`)로 실제 앱 화면을 뽑아 만들었습니다. 파일 이름은 예시입니다.

글꼴: Wanted Sans, SIL Open Font License 1.1 (`assets/wanted-sans-OFL.txt`).
