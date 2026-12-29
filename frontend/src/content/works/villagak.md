---
title: 빌라각
order: 7
period: "2026.11 ~ 현재"
logo: ../../assets/images/logo-villagak.png
tech:
  - TypeScript
  - Vite
  - Python
  - FastAPI
  - PostgreSQL
  - PostGIS
  - Caddy
  - Docker
  - AWS EC2
  - AWS RDS
  - GitHub Actions
  - Terraform
visit: https://villagak.com
diagram: villagak
design:
  - Caddy 가 HTTPS 와 정적 화면을 맡고, API 요청은 FastAPI 로 전달합니다. 구역 경계와 필지 계산은 PostGIS 로 처리하며, 모든 인프라는 Terraform 으로 관리합니다.
  - main 에 병합하면 GitHub Actions 가 이미지를 빌드하여 ECR 에 올리고 EC2 에 배포합니다. 새 API가 정상인지 확인한 뒤 트래픽을 넘깁니다. Blue-Green 배포를 시험할 때 보낸 요청 73건이 모두 성공했습니다.
---

서울 재개발 구역의 빌라 실거래가, 노후도, 공시가격 순위를 지도에서 한 번에 보는 서비스입니다 🏘️\
구역을 직접 그리거나 공식 구역을 골라 분석할 수 있으며, 기획부터 개발, 운영까지 직접 하고 있습니다.
