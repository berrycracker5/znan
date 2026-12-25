---
title: Instouch
order: 5
period: "2025.05 ~ 2025.07"
logo: ../../assets/images/logo-instouch.webp
logoClass: scale-180 rounded-sm
tech:
  - React
  - NodeJS
  - Express
  - PostgreSQL
  - GitHub Actions
  - GHCR
  - NGINX
  - AWS EC2
  - Docker
  - Kubernetes
diagram: instouch
design:
  - React 와 Express 로 개발하여 GitHub 에 push 하면, GitHub Actions 를 통해 Docker 이미지를 빌드하고 GitHub Container Registry 에 업로드합니다. 해당 GHCR 을 바라보고 있는 Deployment 에 새로운 image 를 pull 시키기 위해, 서버에 SSH 로 연결하여 명령하는 것으로서 DevOps 를 구현하였습니다.
  - EC2 서버에서는 리버스 프록시인 Nginx 에 TLS 설정을 한 뒤, 외부통신을 받아 Kubernetes Cluster로 전달합니다. Cluster 내에서는 HTTPRoute 를 통해 내부 서비스로 Routing 되며, WEB, WAS, DB 는 각각 별도의 Deployment 로 구성되어 있습니다.
---

제가 갖고 있는 모든 기술 스택을 활용해보고자 만든 어플리케이션입니다🔥
사용자의 응답을 기반으로, 비슷한 성향을 가진 사람들의 인스타그램 ID를 연결해주는 소셜 매칭 웹앱입니다.
