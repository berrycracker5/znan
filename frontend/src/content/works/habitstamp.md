---
title: HabitStamp V2
order: 6
period: "2026.04.02 ~ 2026.04.06"
logo: ../../assets/images/logo-habitstamp.png
logoClass: scale-130
tech:
  - Next.js
  - TypeScript
  - Tailwind CSS
  - Zustand
  - AWS Lambda
  - DynamoDB
  - Cognito
  - API Gateway
  - Terraform
visit: https://habitstamp.znan.online
diagram: habitstamp
design:
  - Next.js 프론트엔드는 Vercel에서 호스팅되며, Amplify Auth를 통해 Cognito 인증(이메일 + Google OAuth)을 처리합니다. 백엔드는 단일 Lambda에서 7개 API 라우트를 처리하고, API Gateway의 Cognito Authorizer가 JWT를 검증합니다. 모든 인프라는 Terraform으로 관리됩니다.
---

기존 HabitStamp를 완전히 새로 설계한 버전입니다 🏋️\
Next.js + Serverless 아키텍처로 전환하고, Cognito 인증과 Terraform IaC를 도입하여 프로덕션 수준의 풀스택 앱으로 재구축하였습니다.
