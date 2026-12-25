---
title: 빌라각
start: "2026-11"
ongoing: true
summary: 서울 재개발 구역의 빌라 실거래가, 노후도, 공시가격 순위를 지도에서 한 번에 보는 서비스입니다. 기획부터 개발, 운영까지 직접 합니다.
tech:
  [
    TypeScript,
    Vite,
    Python,
    FastAPI,
    PostgreSQL,
    PostGIS,
    Caddy,
    Docker,
    AWS EC2,
    AWS RDS,
    GitHub Actions,
    Terraform,
  ]
link:
  label: villagak.com 열기
  url: https://villagak.com
page:
  description: 서울 재개발 구역의 빌라 실거래가, 노후도, 공시가격 순위를 지도에서 보는 서비스 빌라각의 구조를 소개합니다.
  diagrams:
    - id: villagak
      title: 요청과 배포가 서버에서 만납니다
      request: Caddy가 HTTPS와 정적 화면을 맡고, API 요청은 FastAPI로 넘깁니다. 구역 경계와 필지 계산은 PostGIS가 합니다. 인프라는 모두 Terraform으로 관리합니다.
      deploy: main에 병합하면 GitHub Actions가 이미지를 만들어 ECR에 올리고 EC2에 배포합니다. 새 API가 정상인지 확인한 뒤 바꾸는 블루그린 방식이라 배포 중에도 서비스가 끊기지 않습니다. 실제로 배포하는 동안 보낸 요청 73건이 모두 성공했습니다.
---

지도에서 공식 재개발 구역을 고르거나 동네를 직접 그려 분석합니다. 실거래가부터 노후도, 내 공시가격이 그 구역에서 몇 번째인지까지 한 화면에서 이어 봅니다.
