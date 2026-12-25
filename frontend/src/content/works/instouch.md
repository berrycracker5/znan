---
title: Instouch
start: "2025-05"
end: "2025-07"
summary: 질문에 답하면 성향이 비슷한 사람의 인스타그램을 이어 주는 웹앱입니다. 그때까지 배운 기술을 모두 써 보려고 만들어 쿠버네티스에 올렸습니다.
tech:
  [
    React,
    Node.js,
    Express,
    PostgreSQL,
    GitHub Actions,
    GHCR,
    NGINX,
    AWS EC2,
    Docker,
    Kubernetes,
  ]
page:
  description: 성향이 비슷한 사람의 인스타그램을 이어 주는 웹앱 Instouch를 쿠버네티스에서 운영한 구조를 소개합니다.
  diagrams:
    - id: instouch
      title: EC2 안에 쿠버네티스를 두었습니다
      request: NGINX가 HTTPS를 맡고 요청을 쿠버네티스 클러스터로 넘깁니다. 클러스터 안에서는 HTTPRoute가 요청을 화면과 API로 나눕니다. 화면, API, 데이터베이스는 각각 다른 Deployment입니다.
      deploy: GitHub에 올리면 GitHub Actions가 Docker 이미지를 만들어 GitHub Container Registry에 올립니다. 그다음 SSH로 서버에 접속해 Deployment가 새 이미지를 받게 합니다.
---
