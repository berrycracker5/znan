# znan

풀스택 개발자 박진완의 소개 사이트입니다. [www.znan.online](https://www.znan.online)

## 구성

[Astro](https://astro.build)와 [Tailwind CSS](https://tailwindcss.com)로 빌드한 정적 페이지를 Vercel에서 내보냅니다. 서버와 데이터베이스는 없습니다. 자바스크립트는 밝기, 메뉴, 질문 펼치기, 구성도에만 몇 KB를 씁니다.

```
frontend/
├── src/content/       # 글. 경력은 jobs, 프로젝트는 works
├── src/data/          # 연락처와 구성도 데이터
├── src/components/    # 머리글, 옆 메뉴, 질문, 경력, 프로젝트, 구성도
├── src/scripts/       # 구성도의 선을 그리는 코드
├── src/layouts/       # 모든 페이지의 틀과 검색 정보
├── src/pages/         # 첫 화면, 404
└── tests/             # Playwright 검사
```

- **구성도**는 상자 자리만 행과 열로 적습니다. 선은 화면에 놓인 상자를 재서 잇기 때문에 폭이 바뀌어도 맞습니다.
- **보안 정책(CSP)**은 빌드할 때 스크립트와 스타일의 해시를 계산해 넣습니다. 그래서 HTML에 `style` 속성을 쓰면 막힙니다.

## 내용 고치기

- **경력**은 `src/content/jobs/`에 파일을 더합니다. `start`가 빠른 것부터 놓이고, `title`을 빼면 바로 위 회사에서 맡은 일로 묶입니다.
- **프로젝트**는 `src/content/works/`에 파일을 더합니다. `order`가 큰 것부터 놓입니다. 구성도는 `src/data/diagrams.ts`에 더하고 그 이름을 `diagram`에 적습니다.
- **첫 문장과 Ask Me**는 `src/pages/index.astro`에 있습니다.

## 실행

Node.js 24가 필요합니다.

```bash
cd frontend
npm ci
npm run dev       # 개발 서버
npm run build     # dist/에 빌드
npm run check     # 타입 검사
npm test          # 빌드한 결과를 브라우저로 검사
```

배포된 사이트는 `BASE_URL=https://www.znan.online npm test`로 검사합니다.

## 배포

PR을 올리면 Vercel이 미리보기를 만들고 GitHub Actions가 검사합니다. `main`에 병합하면 바로 운영에 배포됩니다.

방문은 [Vercel Web Analytics](https://vercel.com/docs/analytics)로 셉니다. 쿠키를 쓰지 않고, 운영에 배포할 때만 스크립트를 넣습니다. `npm test`로 배포된 사이트를 검사해도 방문으로 세지 않습니다.

2026년 12월까지의 Next.js 화면과 Fastify 서버는 [이전 커밋](https://github.com/berrycracker5/znan/tree/51feb84)에 남아 있습니다.
