import CaringNoteLogo from "@/assets/images/logo-caringnote.png";
import CkaLogo from "@/assets/images/logo-cka.png";
import HabitstampLogo from "@/assets/images/logo-habitstamp.png";
import InstouchLogo from "@/assets/images/logo-instouch.webp";
import VillagakLogo from "@/assets/images/logo-villagak.png";
import ZnanV1Logo from "@/assets/images/logo-znanv1.png";
import Image from "next/image";
import React from "react";
import PortfolioSection from "../components/PortfolioSection";
import PortfolioSectionContent from "../components/PortfolioSectionContent";
import PortfolioSectionTitle from "../components/PortfolioSectionTitle";
import ArchitectureDiagram from "./architecture/ArchitectureDiagram";
import {
  habitstampV1Diagram,
  habitstampV2Diagram,
  instouchDiagram,
  portfolioV1Diagram,
  villagakDiagram,
} from "./architecture/diagrams";
import ProjectItem from "./ProjectItem";
import SystemDesign from "./SystemDesign";
import SystemDesignDescription from "./SystemDesignDescription";

interface ProjectSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const ProjectSection: React.FC<ProjectSectionProps> = ({
  className,
  ...rest
}) => {
  return (
    <PortfolioSection className={className} {...rest}>
      <PortfolioSectionTitle>Projects</PortfolioSectionTitle>
      <PortfolioSectionContent className="gap-y-20 md:gap-y-28">
        <ProjectItem
          logo={
            <Image src={VillagakLogo} alt="빌라각 Logo" className="h-9 w-9" />
          }
          title="빌라각"
          period="2026.11 ~ 현재"
          description={
            <>
              서울 재개발 구역의 빌라 실거래가, 노후도, 공시가격 순위를 지도에서
              한 번에 보는 서비스입니다 🏘️
              <br />
              구역을 직접 그리거나 공식 구역을 골라 분석할 수 있으며, 기획부터
              개발, 운영까지 직접 하고 있습니다.
            </>
          }
          badgeTextList={[
            "TypeScript",
            "Vite",
            "Python",
            "FastAPI",
            "PostgreSQL",
            "PostGIS",
            "Caddy",
            "Docker",
            "AWS EC2",
            "AWS RDS",
            "GitHub Actions",
            "Terraform",
          ]}
          visitLink="https://villagak.com"
        >
          <SystemDesign>
            <ArchitectureDiagram {...villagakDiagram} />
            <SystemDesignDescription>
              Caddy 가 HTTPS 와 정적 화면을 맡고, API 요청은 FastAPI 로
              전달합니다. 구역 경계와 필지 계산은 PostGIS 로 처리하며, 모든
              인프라는 Terraform 으로 관리합니다.
            </SystemDesignDescription>
            <SystemDesignDescription>
              main 에 병합하면 GitHub Actions 가 이미지를 빌드하여 ECR 에 올리고
              EC2 에 배포합니다. 새 API 가 정상인지 확인한 뒤 교체하는
              Blue-Green 방식으로, 배포 중에도 서비스가 끊기지 않습니다.
            </SystemDesignDescription>
          </SystemDesign>
        </ProjectItem>
        <ProjectItem
          logo={
            <Image
              src={HabitstampLogo}
              alt="HabitStamp V2 Logo"
              className="h-9 w-9 scale-130"
            />
          }
          title="HabitStamp V2"
          period="2026.04.02 ~ 2026.04.06"
          description={
            <>
              기존 HabitStamp를 완전히 새로 설계한 버전입니다 🏋️
              <br />
              Next.js + Serverless 아키텍처로 전환하고, Cognito 인증과 Terraform
              IaC를 도입하여 프로덕션 수준의 풀스택 앱으로 재구축하였습니다.
            </>
          }
          badgeTextList={[
            "Next.js",
            "TypeScript",
            "Tailwind CSS",
            "Zustand",
            "AWS Lambda",
            "DynamoDB",
            "Cognito",
            "API Gateway",
            "Terraform",
          ]}
          visitLink="https://habitstamp.znan.online"
        >
          <SystemDesign>
            <ArchitectureDiagram {...habitstampV2Diagram} />
            <SystemDesignDescription>
              Next.js 프론트엔드는 Vercel에서 호스팅되며, Amplify Auth를 통해
              Cognito 인증(이메일 + Google OAuth)을 처리합니다. 백엔드는 단일
              Lambda에서 7개 API 라우트를 처리하고, API Gateway의 Cognito
              Authorizer가 JWT를 검증합니다. 모든 인프라는 Terraform으로
              관리됩니다.
            </SystemDesignDescription>
          </SystemDesign>
        </ProjectItem>
        <ProjectItem
          logo={
            <Image
              src={InstouchLogo}
              alt="Instouch Logo"
              className="h-9 w-9 scale-180 rounded-sm"
            />
          }
          title="Instouch"
          period="2025.05 ~ 2025.07"
          description={`제가 갖고 있는 모든 기술 스택을 활용해보고자 만든 어플리케이션입니다🔥
          사용자의 응답을 기반으로, 비슷한 성향을 가진 사람들의 인스타그램 ID를 연결해주는 소셜 매칭 웹앱입니다.
          `}
          badgeTextList={[
            "React",
            "NodeJS",
            "Express",
            "PostgreSQL",
            "GitHub Actions",
            "GHCR",
            "NGINX",
            "AWS EC2",
            "Docker",
            "Kubernetes",
          ]}
        >
          <SystemDesign>
            <ArchitectureDiagram {...instouchDiagram} />
            <SystemDesignDescription>
              React 와 Express 로 개발하여 GitHub 에 push 하면, GitHub Actions
              를 통해 Docker 이미지를 빌드하고 GitHub Container Registry 에
              업로드합니다. 해당 GHCR 을 바라보고 있는 Deployment 에 새로운
              image 를 pull 시키기 위해, 서버에 SSH 로 연결하여 명령하는
              것으로서 DevOps 를 구현하였습니다.
            </SystemDesignDescription>
            <SystemDesignDescription>
              EC2 서버에서는 리버스 프록시인 Nginx 에 TLS 설정을 한 뒤,
              외부통신을 받아 Kubernetes Cluster로 전달합니다. Cluster 내에서는
              HTTPRoute 를 통해 내부 서비스로 Routing 되며, WEB, WAS, DB 는 각각
              별도의 Deployment 로 구성되어 있습니다.
            </SystemDesignDescription>
          </SystemDesign>
        </ProjectItem>
        <ProjectItem
          logo={
            <Image
              src={CkaLogo}
              alt="CKA Certification Logo"
              className="h-9 w-9 rounded-sm"
            />
          }
          title="CKA Certification Study"
          period="2025.05.09 취득 ✔"
          description={`Kubernetes 를 학습하기 위한 개인 스터디 프로젝트입니다📚
            CKA 자격증 취득을 목표로, Udemy 강의를 학습하고 EC2 에서 Kubernetes 클러스터를 구축해보았습니다.
            `}
          badgeClassName="mt-4"
          badgeTextList={["Kubernetes", "Docker", "Linux"]}
        />
        <ProjectItem
          logo={
            <Image
              src={CaringNoteLogo}
              alt="Caring Note Logo"
              className="h-9 w-9 rounded-sm"
            />
          }
          title="CaringNote"
          period="2024.10 ~ 2025.02"
          description={`Kakao Impact 에서 주최한 기술 중심의 사회문제해결 프로젝트입니다💊
            CaringNote 라는 LAB 에서 다른 팀원들과 함께 비영리단체의 복약상담 관리 시스템을 개발하는 프로젝트로서,
            저는 FE 개발을 담당하였습니다.
            `}
          badgeClassName="mt-4"
          badgeTextList={["React", "TailwindCSS", "Shadcn-UI", "PNPM"]}
        />
        <ProjectItem
          logo={
            <Image
              src={HabitstampLogo}
              alt="HabitStamp Logo"
              className="h-9 w-9 scale-130"
            />
          }
          title="HabitStamp"
          period="2023.08 ~ 2023.12"
          description={`AWS 학습 이후 활용하기 위한 목적으로, 제가 쓰려고 만든 습관형성 어플리케이션입니다.
              캘린더에 성공여부를 체크하여 달성률을 확인하는 용도입니다 📆
              `}
          badgeTextList={["React", "Spring Boot", "JAVA", "AWS"]}
        >
          <SystemDesign>
            <ArchitectureDiagram {...habitstampV1Diagram} />
            <SystemDesignDescription>
              Local에서 React 를 빌드하여 S3 에 업로드하고, CloudFront 를 통해
              정적 파일 배포합니다. Spring Boot 로 작성한 백엔드 로직은 Lambda
              에서 실행되며, DynamoDB 를 통해 데이터를 저장합니다. Lambda 는 API
              Gateway 를 통해 외부와 통신합니다.
            </SystemDesignDescription>
          </SystemDesign>
        </ProjectItem>
        <ProjectItem
          logo={
            <Image
              src={ZnanV1Logo}
              alt="ZNAN Portfolio Logo"
              className="h-9 w-9 rounded-sm"
            />
          }
          title="Portfolio V1"
          period="2023.04 ~ 2023.06"
          description={
            <>
              React 학습 이후 처음으로 만든 포트폴리오 웹사이트입니다.
              <br />
              당시 반응형을 고려하지 못하여 모바일 환경에서만 작동하는 귀여운
              프로젝트입니다 😅
            </>
          }
          badgeTextList={["React", "TypeScript", "NPM", "Git"]}
          visitLink="https://v1.znan.online"
        >
          <SystemDesign>
            <ArchitectureDiagram {...portfolioV1Diagram} />
            <SystemDesignDescription>
              React 개발 후 GitHub 에 올리고, Vercel 에서 해당 repository 를
              빌드한 뒤 배포하는 간단한 구성입니다. 도메인만 별도로 구매하여
              CNAME 연결하였습니다.
            </SystemDesignDescription>
          </SystemDesign>
        </ProjectItem>
      </PortfolioSectionContent>
    </PortfolioSection>
  );
};

export default ProjectSection;
