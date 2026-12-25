# znan

풀스택 개발자 박진완의 소개 사이트입니다. [www.znan.online](https://www.znan.online)

파란 선은 낮에 회사에서 한 일, 주황 선은 퇴근 후 직접 만든 서비스입니다. 두 선이 첫 화면에서 갈라져 시간표를 따라 나란히 내려갑니다.

## 구성

[Astro](https://astro.build)로 빌드한 정적 페이지를 Vercel에서 내보냅니다. 서버와 데이터베이스는 없습니다. 화면에 보내는 자바스크립트는 낮과 밤을 바꾸는 몇 줄이 전부입니다.

```
frontend/
├── src/content/       # 글. 회사 일은 jobs, 직접 만든 것은 works
├── src/data/          # 연락처와 구성도 데이터
├── src/lib/           # 구성도 좌표 계산, 공유 이미지, 날짜 표기
├── src/components/    # 시간표, 구성도, 낮밤 버튼
├── src/pages/         # 첫 화면, 상세, 이력서, 404
├── scripts/           # 쓰는 글자만 담은 글꼴 만들기
└── tests/             # Playwright 검사
```

- **구성도**는 상자 위치를 행과 열로만 적으면 빌드할 때 넓은 화면용과 좁은 화면용 SVG를 계산합니다.
- **글꼴**은 빌드할 때 실제로 쓰는 글자만 골라 Pretendard를 다시 만듭니다. 6MB가 넘는 글꼴이 80KB 안팎으로 줄어듭니다.
- **공유 이미지**는 페이지마다 빌드할 때 그립니다.

## 내용 고치기

글은 `frontend/src/content` 아래 마크다운만 고치면 됩니다. 첫 화면, 상세 페이지, 이력서, 공유 이미지에 함께 반영됩니다.

- 회사 일을 더할 때는 `jobs/`에 파일을 만들고 `title`과 `start`를 적습니다.
- 직접 만든 것을 더할 때는 `works/`에 파일을 만듭니다. `page`를 적으면 상세 페이지가 생기고, 구성도는 `src/data/diagrams.ts`에 더합니다.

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

2026년 12월까지의 Next.js 화면과 Fastify 서버는 [이전 커밋](https://github.com/berrycracker5/znan/tree/51feb84)에 남아 있습니다.
