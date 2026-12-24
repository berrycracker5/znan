import ApiGatewayIcon from "@/assets/icons/aws-apigateway.svg";
import CloudFrontIcon from "@/assets/icons/aws-cloudfront.svg";
import CognitoIcon from "@/assets/icons/aws-cognito.svg";
import DynamoDBIcon from "@/assets/icons/aws-dynamodb.svg";
import Ec2Icon from "@/assets/icons/aws-ec2.svg";
import LambdaIcon from "@/assets/icons/aws-lambda.svg";
import S3Icon from "@/assets/icons/aws-s3.svg";
import ExpressIcon from "@/assets/icons/express.svg";
import FastapiIcon from "@/assets/icons/fastapi.svg";
import GhcrIcon from "@/assets/icons/ghcr.png";
import GithubActionsIcon from "@/assets/icons/github-actions.svg";
import GithubIcon from "@/assets/icons/github.svg";
import InternetIcon from "@/assets/icons/internet.svg";
import KubernetesIcon from "@/assets/icons/kubernetes.svg";
import NextjsIcon from "@/assets/icons/nextjs.svg";
import NginxIcon from "@/assets/icons/nginx.svg";
import NodejsIcon from "@/assets/icons/nodejs.svg";
import PostgresIcon from "@/assets/icons/postgres.svg";
import ReactIcon from "@/assets/icons/react.svg";
import SpringIcon from "@/assets/icons/spring.svg";
import TypescriptIcon from "@/assets/icons/typescript.svg";
import VercelIcon from "@/assets/icons/vercel.svg";
import { ContainerIcon, LockKeyholeIcon } from "lucide-react";
import Image from "next/image";
import type { ArchitectureDiagramProps } from "./ArchitectureDiagram";

const icon = "h-6 w-6 shrink-0";
const groupIcon = "h-4 w-4 shrink-0";

export const villagakDiagram: ArchitectureDiagramProps = {
  title: "빌라각",
  wideColumns: 5,
  groups: [
    {
      id: "aws",
      label: "AWS, Terraform",
      labelAt: "top-right",
      depth: 2,
      tone: "amber",
      wide: "1 / 2 / 3 / 5",
      compact: "2 / 1 / 4 / 4",
    },
    {
      id: "ec2",
      label: "EC2, Docker",
      labelAt: "top-right",
      icon: <Ec2Icon className={groupIcon} />,
      tone: "blue",
      wide: "1 / 2 / 2 / 4",
      compact: "2 / 1 / 3 / 3",
    },
    {
      id: "dev",
      label: "👨‍💻",
      tone: "gray",
      wide: "1 / 5 / 2 / 6",
      compact: "5 / 2 / 6 / 3",
    },
  ],
  nodes: [
    {
      id: "internet",
      label: "Internet",
      icon: <InternetIcon className={icon} />,
      pill: true,
      wide: "1 / 1 / 2 / 2",
      compact: "1 / 1 / 2 / 3",
    },
    {
      id: "caddy",
      label: "Caddy",
      sub: "HTTPS, WEB",
      icon: <LockKeyholeIcon className={icon} />,
      wide: "1 / 2 / 2 / 3",
      compact: "2 / 1 / 3 / 2",
    },
    {
      id: "api",
      label: "FastAPI",
      sub: "WAS",
      icon: <FastapiIcon className={icon} />,
      wide: "1 / 3 / 2 / 4",
      compact: "2 / 2 / 3 / 3",
    },
    {
      id: "db",
      label: "PostgreSQL",
      sub: "RDS, PostGIS",
      icon: <PostgresIcon className={icon} />,
      wide: "1 / 4 / 2 / 5",
      compact: "2 / 3 / 3 / 4",
    },
    {
      id: "ecr",
      label: "ECR",
      icon: (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#ED7100] text-white">
          <ContainerIcon className="h-4 w-4" />
        </span>
      ),
      wide: "2 / 3 / 3 / 4",
      compact: "3 / 2 / 4 / 3",
    },
    {
      id: "actions",
      label: "GitHub Actions",
      icon: <GithubActionsIcon className={icon} />,
      wide: "2 / 5 / 3 / 6",
      compact: "4 / 2 / 5 / 3",
    },
    {
      id: "code",
      label: "TypeScript, Python",
      icon: (
        <>
          <TypescriptIcon className={icon} />
          <FastapiIcon className={icon} />
        </>
      ),
      wide: "1 / 5 / 2 / 6",
      compact: "5 / 2 / 6 / 3",
    },
  ],
  edges: [
    {
      from: "internet",
      to: "caddy",
      flow: "request",
      step: 0,
      bend: 0.3,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "caddy",
      to: "api",
      flow: "request",
      step: 1,
      wide: "rl",
      compact: "rl",
    },
    {
      from: "api",
      to: "db",
      flow: "request",
      step: 2,
      wide: "rl",
      compact: "rl",
    },
    {
      from: "code",
      to: "actions",
      flow: "deploy",
      step: 0,
      label: "push",
      wide: "bt",
      compact: "tb",
    },
    {
      from: "actions",
      to: "ecr",
      flow: "deploy",
      step: 1,
      label: "build",
      wide: "lr",
      compact: "tb",
    },
    {
      from: "ecr",
      to: "ec2",
      flow: "deploy",
      step: 2,
      label: "image pull",
      wide: "tb",
      compact: "tb",
    },
  ],
};

export const portfolioV1Diagram: ArchitectureDiagramProps = {
  title: "Portfolio V1",
  wideColumns: 4,
  groups: [
    {
      id: "dev",
      label: "👨‍💻",
      tone: "gray",
      wide: "1 / 4 / 2 / 5",
      compact: "4 / 2 / 5 / 3",
    },
  ],
  nodes: [
    {
      id: "internet",
      label: "Internet",
      icon: <InternetIcon className={icon} />,
      pill: true,
      wide: "1 / 1 / 2 / 2",
      compact: "1 / 1 / 2 / 4",
    },
    {
      id: "vercel",
      label: "Vercel",
      icon: <VercelIcon className={icon} />,
      wide: "1 / 2 / 2 / 3",
      compact: "2 / 2 / 3 / 3",
    },
    {
      id: "github",
      label: "GitHub",
      icon: <GithubIcon className={icon} />,
      wide: "1 / 3 / 2 / 4",
      compact: "3 / 2 / 4 / 3",
    },
    {
      id: "react",
      label: "React",
      icon: <ReactIcon className={icon} />,
      wide: "1 / 4 / 2 / 5",
      compact: "4 / 2 / 5 / 3",
    },
  ],
  edges: [
    {
      from: "internet",
      to: "vercel",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "react",
      to: "github",
      flow: "deploy",
      step: 0,
      label: "push",
      wide: "lr",
      compact: "tb",
    },
    {
      from: "github",
      to: "vercel",
      flow: "deploy",
      step: 1,
      label: "👀",
      wide: "lr",
      compact: "tb",
    },
  ],
};

export const habitstampV1Diagram: ArchitectureDiagramProps = {
  title: "HabitStamp",
  wideColumns: 4,
  groups: [
    {
      id: "aws",
      label: "AWS",
      labelAt: "top-right",
      tone: "amber",
      wide: "1 / 2 / 4 / 4",
      compact: "2 / 1 / 4 / 4",
    },
    {
      id: "dev",
      label: "👨‍💻",
      tone: "gray",
      wide: "1 / 4 / 3 / 5",
      compact: "4 / 1 / 5 / 3",
    },
  ],
  nodes: [
    {
      id: "internet",
      label: "Internet",
      icon: <InternetIcon className={icon} />,
      pill: true,
      wide: "1 / 1 / 3 / 2",
      compact: "1 / 1 / 2 / 3",
    },
    {
      id: "cloudfront",
      label: "CloudFront",
      icon: <CloudFrontIcon className={icon} />,
      wide: "1 / 2 / 2 / 3",
      compact: "2 / 1 / 3 / 2",
    },
    {
      id: "apigateway",
      label: "API Gateway",
      icon: <ApiGatewayIcon className={icon} />,
      wide: "2 / 2 / 3 / 3",
      compact: "2 / 2 / 3 / 3",
    },
    {
      id: "s3",
      label: "S3",
      icon: <S3Icon className={icon} />,
      wide: "1 / 3 / 2 / 4",
      compact: "3 / 1 / 4 / 2",
    },
    {
      id: "lambda",
      label: "Lambda",
      icon: <LambdaIcon className={icon} />,
      wide: "2 / 3 / 3 / 4",
      compact: "3 / 2 / 4 / 3",
    },
    {
      id: "dynamodb",
      label: "DynamoDB",
      icon: <DynamoDBIcon className={icon} />,
      wide: "3 / 3 / 4 / 4",
      compact: "3 / 3 / 4 / 4",
    },
    {
      id: "react",
      label: "React",
      icon: <ReactIcon className={icon} />,
      wide: "1 / 4 / 2 / 5",
      compact: "4 / 1 / 5 / 2",
    },
    {
      id: "spring",
      label: "Spring",
      icon: <SpringIcon className={icon} />,
      wide: "2 / 4 / 3 / 5",
      compact: "4 / 2 / 5 / 3",
    },
  ],
  edges: [
    {
      from: "internet",
      to: "cloudfront",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "internet",
      to: "apigateway",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "cloudfront",
      to: "s3",
      flow: "request",
      step: 1,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "apigateway",
      to: "lambda",
      flow: "request",
      step: 1,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "lambda",
      to: "dynamodb",
      flow: "request",
      step: 2,
      wide: "bt",
      compact: "rl",
    },
    {
      from: "react",
      to: "s3",
      flow: "deploy",
      step: 0,
      label: "/build",
      wide: "lr",
      compact: "tb",
    },
    {
      from: "spring",
      to: "lambda",
      flow: "deploy",
      step: 0,
      label: ".jar",
      wide: "lr",
      compact: "tb",
    },
  ],
};

export const instouchDiagram: ArchitectureDiagramProps = {
  title: "Instouch",
  wideColumns: 5,
  groups: [
    {
      id: "ec2",
      label: "AWS EC2",
      icon: <Ec2Icon className={groupIcon} />,
      tone: "amber",
      depth: 2,
      wide: "1 / 2 / 3 / 6",
      compact: "2 / 1 / 5 / 4",
    },
    {
      id: "k8s",
      label: "Kubernetes",
      icon: <KubernetesIcon className={groupIcon} />,
      tone: "blue",
      wide: "1 / 3 / 3 / 6",
      compact: "3 / 1 / 5 / 4",
    },
    {
      id: "github",
      label: "GitHub",
      labelAt: "bottom-left",
      icon: <GithubIcon className={groupIcon} />,
      tone: "gray",
      wide: "3 / 3 / 4 / 5",
      compact: "5 / 1 / 6 / 3",
    },
    {
      id: "dev",
      label: "👨‍💻",
      tone: "gray",
      wide: "3 / 5 / 4 / 6",
      compact: "6 / 2 / 7 / 3",
    },
  ],
  nodes: [
    {
      id: "internet",
      label: "Internet",
      icon: <InternetIcon className={icon} />,
      pill: true,
      wide: "1 / 1 / 3 / 2",
      compact: "1 / 1 / 2 / 4",
    },
    {
      id: "nginx",
      label: "NGINX",
      sub: "Let's Encrypt",
      icon: <NginxIcon className={icon} />,
      wide: "1 / 2 / 3 / 3",
      compact: "2 / 2 / 3 / 3",
    },
    {
      id: "route",
      label: "HTTPRoute",
      sub: "Gateway API",
      icon: <KubernetesIcon className={icon} />,
      wide: "1 / 3 / 3 / 4",
      compact: "3 / 2 / 4 / 3",
    },
    {
      id: "web",
      label: "Pod (WEB)",
      icon: <ReactIcon className={icon} />,
      wide: "1 / 4 / 2 / 5",
      compact: "4 / 1 / 5 / 2",
    },
    {
      id: "was",
      label: "Pod (WAS)",
      icon: <ExpressIcon className={icon} />,
      wide: "2 / 4 / 3 / 5",
      compact: "4 / 2 / 5 / 3",
    },
    {
      id: "postgres",
      label: "PostgreSQL",
      icon: <PostgresIcon className={icon} />,
      wide: "2 / 5 / 3 / 6",
      compact: "4 / 3 / 5 / 4",
    },
    {
      id: "ghcr",
      label: "GHCR",
      icon: (
        <Image
          src={GhcrIcon}
          alt=""
          className="h-6 w-6 rounded-full bg-black dark:bg-white"
        />
      ),
      wide: "3 / 3 / 4 / 4",
      compact: "5 / 1 / 6 / 2",
    },
    {
      id: "actions",
      label: "Actions",
      icon: <GithubActionsIcon className={icon} />,
      wide: "3 / 4 / 4 / 5",
      compact: "5 / 2 / 6 / 3",
    },
    {
      id: "code",
      label: "React, Express",
      icon: (
        <>
          <ReactIcon className={icon} />
          <ExpressIcon className={icon} />
        </>
      ),
      wide: "3 / 5 / 4 / 6",
      compact: "6 / 2 / 7 / 3",
    },
  ],
  edges: [
    {
      from: "internet",
      to: "nginx",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "nginx",
      to: "route",
      flow: "request",
      step: 1,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "route",
      to: "web",
      flow: "request",
      step: 2,
      label: "/*",
      wide: "rl",
      compact: "bt",
    },
    {
      from: "route",
      to: "was",
      flow: "request",
      step: 2,
      label: "/api/*",
      wide: "rl",
      compact: "bt",
    },
    {
      from: "was",
      to: "postgres",
      flow: "request",
      step: 3,
      wide: "rl",
      compact: "rl",
    },
    {
      from: "code",
      to: "actions",
      flow: "deploy",
      step: 0,
      label: "push",
      wide: "lr",
      compact: "tb",
    },
    {
      from: "actions",
      to: "ghcr",
      flow: "deploy",
      step: 1,
      label: "build",
      wide: "lr",
      compact: "lr",
    },
    {
      from: "actions",
      to: "k8s",
      flow: "deploy",
      step: 2,
      label: "rollout restart",
      wide: "tb",
      compact: "tb",
    },
    {
      from: "ghcr",
      to: "k8s",
      flow: "deploy",
      step: 3,
      label: "image pull",
      wide: "tb",
      compact: "tb",
    },
  ],
};

export const habitstampV2Diagram: ArchitectureDiagramProps = {
  title: "HabitStamp V2",
  wideColumns: 4,
  groups: [
    {
      id: "aws",
      label: "AWS, Terraform",
      labelAt: "top-right",
      tone: "amber",
      wide: "2 / 2 / 4 / 4",
      compact: "2 / 2 / 4 / 4",
    },
    {
      id: "dev",
      label: "👨‍💻",
      tone: "gray",
      wide: "1 / 4 / 3 / 5",
      compact: "4 / 1 / 5 / 3",
    },
  ],
  nodes: [
    {
      id: "internet",
      label: "Internet",
      icon: <InternetIcon className={icon} />,
      pill: true,
      wide: "1 / 1 / 3 / 2",
      compact: "1 / 1 / 2 / 3",
    },
    {
      id: "vercel",
      label: "Vercel",
      icon: <VercelIcon className={icon} />,
      wide: "1 / 2 / 2 / 3",
      compact: "2 / 1 / 3 / 2",
    },
    {
      id: "apigateway",
      label: "API Gateway",
      icon: <ApiGatewayIcon className={icon} />,
      wide: "2 / 2 / 3 / 3",
      compact: "2 / 2 / 3 / 3",
    },
    {
      id: "cognito",
      label: "Cognito",
      icon: <CognitoIcon className={icon} />,
      wide: "3 / 2 / 4 / 3",
      compact: "2 / 3 / 3 / 4",
    },
    {
      id: "lambda",
      label: "Lambda",
      icon: <LambdaIcon className={icon} />,
      wide: "2 / 3 / 3 / 4",
      compact: "3 / 2 / 4 / 3",
    },
    {
      id: "dynamodb",
      label: "DynamoDB",
      icon: <DynamoDBIcon className={icon} />,
      wide: "3 / 3 / 4 / 4",
      compact: "3 / 3 / 4 / 4",
    },
    {
      id: "nextjs",
      label: "Next.js",
      icon: (
        <NextjsIcon className="h-6 w-6 shrink-0 rounded-full dark:ring-1 dark:ring-gray-500" />
      ),
      wide: "1 / 4 / 2 / 5",
      compact: "4 / 1 / 5 / 2",
    },
    {
      id: "nodejs",
      label: "Node.js",
      icon: <NodejsIcon className={icon} />,
      wide: "2 / 4 / 3 / 5",
      compact: "4 / 2 / 5 / 3",
    },
  ],
  edges: [
    {
      from: "internet",
      to: "vercel",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "internet",
      to: "apigateway",
      flow: "request",
      step: 0,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "apigateway",
      to: "cognito",
      flow: "request",
      step: 1,
      label: "JWT 검증",
      compactLabel: "JWT",
      wide: "bt",
      compact: "rl",
    },
    {
      from: "apigateway",
      to: "lambda",
      flow: "request",
      step: 2,
      wide: "rl",
      compact: "bt",
    },
    {
      from: "lambda",
      to: "dynamodb",
      flow: "request",
      step: 3,
      wide: "bt",
      compact: "rl",
    },
    {
      from: "nextjs",
      to: "vercel",
      flow: "deploy",
      step: 0,
      wide: "lr",
      compact: "tb",
    },
    {
      from: "nodejs",
      to: "lambda",
      flow: "deploy",
      step: 0,
      wide: "lr",
      compact: "tb",
    },
  ],
};
