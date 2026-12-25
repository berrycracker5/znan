---
title: HabitStamp
order: 2
period: "2023.08 ~ 2023.12"
logo: ../../assets/images/logo-habitstamp.png
logoClass: scale-130
tech:
  - React
  - Spring Boot
  - JAVA
  - AWS
diagram: habitstamp-v1
design:
  - Local에서 React 를 빌드하여 S3 에 업로드하고, CloudFront 를 통해 정적 파일 배포합니다. Spring Boot 로 작성한 백엔드 로직은 Lambda 에서 실행되며, DynamoDB 를 통해 데이터를 저장합니다. Lambda 는 API Gateway 를 통해 외부와 통신합니다.
---

AWS 학습 이후 활용하기 위한 목적으로, 제가 쓰려고 만든 습관형성 어플리케이션입니다.
캘린더에 성공여부를 체크하여 달성률을 확인하는 용도입니다 📆
