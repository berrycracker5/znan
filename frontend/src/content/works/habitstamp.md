---
title: HabitStamp
start: "2026-04"
summary: 습관을 지킨 날을 달력에 남기고 달성률을 보는 앱입니다. 2023년에 만든 첫 버전을 서버리스 구조로 새로 설계했습니다.
tech:
  [
    Next.js,
    TypeScript,
    Tailwind CSS,
    Zustand,
    AWS Lambda,
    DynamoDB,
    Cognito,
    API Gateway,
    Terraform,
  ]
link:
  label: HabitStamp 열기
  url: https://habitstamp.znan.online
page:
  description: 습관을 달력에 남기는 앱 HabitStamp의 2023년 첫 버전과 2026년 새 버전 구조를 나란히 소개합니다.
  diagrams:
    - id: habitstamp
      title: 2026년, 새로 설계한 구조
      request: 화면은 Vercel이 보여 주고, 로그인은 Cognito가 이메일과 Google 계정으로 처리합니다. API Gateway는 로그인 토큰을 먼저 확인한 뒤 Lambda로 넘깁니다. Lambda 하나가 API 7개를 처리합니다.
      deploy: GitHub에 올리면 Vercel이 화면을 빌드해 배포합니다. 서버와 데이터베이스는 Terraform으로 관리합니다.
    - id: habitstampV1
      title: 2023년, 첫 버전의 구조
      request: CloudFront가 S3에 올려 둔 React 화면을 보여 줍니다. API 요청은 API Gateway를 거쳐 Lambda에서 도는 Spring Boot로 가고, 데이터는 DynamoDB에 남습니다.
      deploy: 내 컴퓨터에서 React를 빌드해 S3에 직접 올렸습니다.
---

첫 버전은 AWS를 배운 뒤 직접 쓰려고 만들었습니다. 3년 뒤 화면은 React에서 Next.js로, 서버는 Spring Boot에서 Node.js로 옮기고, 없던 로그인과 인프라 코드를 더했습니다.
