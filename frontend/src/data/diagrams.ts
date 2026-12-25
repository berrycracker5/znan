/**
 * 서비스 구성도. 요청(request)은 Internet 쪽에서, 배포(deploy)는 개발자 쪽에서 들어와 서버에서 만난다.
 *
 * at은 상자의 자리다. 앞은 좁은 화면(위에서 아래로), 뒤의 @2xl은 넓은 화면(왼쪽에서 오른쪽으로)이고
 * 숫자는 grid-area 순서대로 시작 행/시작 열/끝 행/끝 열이다.
 */
export type Flow = "request" | "deploy";
/** 선이 나가는 면과 들어가는 면. "rl"은 오른쪽에서 나가 왼쪽으로 들어간다 */
export type Route = "rl" | "lr" | "tb" | "bt";

export interface DiagramGroup {
  id: string;
  label: string;
  icon?: string;
  tone: "gray" | "amber" | "blue";
  /** 다른 묶음을 감싸는 바깥 묶음 */
  outer?: boolean;
  /** 선이 지나가지 않는 모서리에 이름을 둔다. 기본은 왼쪽 위 */
  labelAt?: "top-left" | "top-right" | "bottom-left";
  at: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  icons: string[];
  pill?: boolean;
  at: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  flow: Flow;
  /** 같은 흐름 안에서 지나가는 순서. 0부터 */
  step: number;
  label?: string;
  compactLabel?: string;
  /** 선이 꺾이는 지점. 0~1이고 기본은 가운데 */
  bend?: number;
  wide: Route;
  compact: Route;
}

export interface Diagram {
  title: string;
  /** 넓은 화면의 열 수 */
  columns: 4 | 5;
  groups: DiagramGroup[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const diagrams = {
  villagak: {
    title: "빌라각",
    columns: 5,
    groups: [
      {
        id: "aws",
        label: "AWS, Terraform",
        tone: "amber",
        labelAt: "top-right",
        outer: true,
        at: "[grid-area:2/1/4/4] @2xl:[grid-area:1/2/3/5]",
      },
      {
        id: "ec2",
        label: "EC2, Docker",
        tone: "blue",
        labelAt: "top-right",
        icon: "aws-ec2",
        at: "[grid-area:2/1/3/3] @2xl:[grid-area:1/2/2/4]",
      },
      {
        id: "dev",
        label: "👨‍💻",
        tone: "gray",
        at: "[grid-area:5/2/6/3] @2xl:[grid-area:1/5/2/6]",
      },
    ],
    nodes: [
      {
        id: "internet",
        label: "Internet",
        icons: ["internet"],
        pill: true,
        at: "[grid-area:1/1/2/3] @2xl:[grid-area:1/1/2/2]",
      },
      {
        id: "caddy",
        label: "Caddy",
        sub: "HTTPS, WEB",
        icons: ["lock-keyhole"],
        at: "[grid-area:2/1/3/2] @2xl:[grid-area:1/2/2/3]",
      },
      {
        id: "api",
        label: "FastAPI",
        sub: "WAS",
        icons: ["fastapi"],
        at: "[grid-area:2/2/3/3] @2xl:[grid-area:1/3/2/4]",
      },
      {
        id: "db",
        label: "PostgreSQL",
        sub: "RDS, PostGIS",
        icons: ["postgres"],
        at: "[grid-area:2/3/3/4] @2xl:[grid-area:1/4/2/5]",
      },
      {
        id: "ecr",
        label: "ECR",
        icons: ["ecr"],
        at: "[grid-area:3/2/4/3] @2xl:[grid-area:2/3/3/4]",
      },
      {
        id: "actions",
        label: "GitHub Actions",
        icons: ["github-actions"],
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:2/5/3/6]",
      },
      {
        id: "code",
        label: "TypeScript, Python",
        icons: ["typescript", "fastapi"],
        at: "[grid-area:5/2/6/3] @2xl:[grid-area:1/5/2/6]",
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
  },
  habitstamp: {
    title: "HabitStamp V2",
    columns: 4,
    groups: [
      {
        id: "aws",
        label: "AWS, Terraform",
        tone: "amber",
        labelAt: "top-right",
        at: "[grid-area:2/2/4/4] @2xl:[grid-area:2/2/4/4]",
      },
      {
        id: "dev",
        label: "👨‍💻",
        tone: "gray",
        at: "[grid-area:4/1/5/3] @2xl:[grid-area:1/4/3/5]",
      },
    ],
    nodes: [
      {
        id: "internet",
        label: "Internet",
        icons: ["internet"],
        pill: true,
        at: "[grid-area:1/1/2/3] @2xl:[grid-area:1/1/3/2]",
      },
      {
        id: "vercel",
        label: "Vercel",
        icons: ["vercel"],
        at: "[grid-area:2/1/3/2] @2xl:[grid-area:1/2/2/3]",
      },
      {
        id: "apigateway",
        label: "API Gateway",
        icons: ["aws-apigateway"],
        at: "[grid-area:2/2/3/3] @2xl:[grid-area:2/2/3/3]",
      },
      {
        id: "cognito",
        label: "Cognito",
        icons: ["aws-cognito"],
        at: "[grid-area:2/3/3/4] @2xl:[grid-area:3/2/4/3]",
      },
      {
        id: "lambda",
        label: "Lambda",
        icons: ["aws-lambda"],
        at: "[grid-area:3/2/4/3] @2xl:[grid-area:2/3/3/4]",
      },
      {
        id: "dynamodb",
        label: "DynamoDB",
        icons: ["aws-dynamodb"],
        at: "[grid-area:3/3/4/4] @2xl:[grid-area:3/3/4/4]",
      },
      {
        id: "nextjs",
        label: "Next.js",
        icons: ["nextjs"],
        at: "[grid-area:4/1/5/2] @2xl:[grid-area:1/4/2/5]",
      },
      {
        id: "nodejs",
        label: "Node.js",
        icons: ["nodejs"],
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:2/4/3/5]",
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
  },
  instouch: {
    title: "Instouch",
    columns: 5,
    groups: [
      {
        id: "ec2",
        label: "AWS EC2",
        tone: "amber",
        outer: true,
        icon: "aws-ec2",
        at: "[grid-area:2/1/5/4] @2xl:[grid-area:1/2/3/6]",
      },
      {
        id: "k8s",
        label: "Kubernetes",
        tone: "blue",
        icon: "kubernetes",
        at: "[grid-area:3/1/5/4] @2xl:[grid-area:1/3/3/6]",
      },
      {
        id: "github",
        label: "GitHub",
        tone: "gray",
        labelAt: "bottom-left",
        icon: "github",
        at: "[grid-area:5/1/6/3] @2xl:[grid-area:3/3/4/5]",
      },
      {
        id: "dev",
        label: "👨‍💻",
        tone: "gray",
        at: "[grid-area:6/2/7/3] @2xl:[grid-area:3/5/4/6]",
      },
    ],
    nodes: [
      {
        id: "internet",
        label: "Internet",
        icons: ["internet"],
        pill: true,
        at: "[grid-area:1/1/2/4] @2xl:[grid-area:1/1/3/2]",
      },
      {
        id: "nginx",
        label: "NGINX",
        sub: "Let's Encrypt",
        icons: ["nginx"],
        at: "[grid-area:2/2/3/3] @2xl:[grid-area:1/2/3/3]",
      },
      {
        id: "route",
        label: "HTTPRoute",
        sub: "Gateway API",
        icons: ["kubernetes"],
        at: "[grid-area:3/2/4/3] @2xl:[grid-area:1/3/3/4]",
      },
      {
        id: "web",
        label: "Pod (WEB)",
        icons: ["react"],
        at: "[grid-area:4/1/5/2] @2xl:[grid-area:1/4/2/5]",
      },
      {
        id: "was",
        label: "Pod (WAS)",
        icons: ["express"],
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:2/4/3/5]",
      },
      {
        id: "postgres",
        label: "PostgreSQL",
        icons: ["postgres"],
        at: "[grid-area:4/3/5/4] @2xl:[grid-area:2/5/3/6]",
      },
      {
        id: "ghcr",
        label: "GHCR",
        icons: ["ghcr"],
        at: "[grid-area:5/1/6/2] @2xl:[grid-area:3/3/4/4]",
      },
      {
        id: "actions",
        label: "Actions",
        icons: ["github-actions"],
        at: "[grid-area:5/2/6/3] @2xl:[grid-area:3/4/4/5]",
      },
      {
        id: "code",
        label: "React, Express",
        icons: ["react", "express"],
        at: "[grid-area:6/2/7/3] @2xl:[grid-area:3/5/4/6]",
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
  },
  "habitstamp-v1": {
    title: "HabitStamp",
    columns: 4,
    groups: [
      {
        id: "aws",
        label: "AWS",
        tone: "amber",
        labelAt: "top-right",
        at: "[grid-area:2/1/4/4] @2xl:[grid-area:1/2/4/4]",
      },
      {
        id: "dev",
        label: "👨‍💻",
        tone: "gray",
        at: "[grid-area:4/1/5/3] @2xl:[grid-area:1/4/3/5]",
      },
    ],
    nodes: [
      {
        id: "internet",
        label: "Internet",
        icons: ["internet"],
        pill: true,
        at: "[grid-area:1/1/2/3] @2xl:[grid-area:1/1/3/2]",
      },
      {
        id: "cloudfront",
        label: "CloudFront",
        icons: ["aws-cloudfront"],
        at: "[grid-area:2/1/3/2] @2xl:[grid-area:1/2/2/3]",
      },
      {
        id: "apigateway",
        label: "API Gateway",
        icons: ["aws-apigateway"],
        at: "[grid-area:2/2/3/3] @2xl:[grid-area:2/2/3/3]",
      },
      {
        id: "s3",
        label: "S3",
        icons: ["aws-s3"],
        at: "[grid-area:3/1/4/2] @2xl:[grid-area:1/3/2/4]",
      },
      {
        id: "lambda",
        label: "Lambda",
        icons: ["aws-lambda"],
        at: "[grid-area:3/2/4/3] @2xl:[grid-area:2/3/3/4]",
      },
      {
        id: "dynamodb",
        label: "DynamoDB",
        icons: ["aws-dynamodb"],
        at: "[grid-area:3/3/4/4] @2xl:[grid-area:3/3/4/4]",
      },
      {
        id: "react",
        label: "React",
        icons: ["react"],
        at: "[grid-area:4/1/5/2] @2xl:[grid-area:1/4/2/5]",
      },
      {
        id: "spring",
        label: "Spring",
        icons: ["spring"],
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:2/4/3/5]",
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
  },
  "portfolio-v1": {
    title: "Portfolio V1",
    columns: 4,
    groups: [
      {
        id: "dev",
        label: "👨‍💻",
        tone: "gray",
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:1/4/2/5]",
      },
    ],
    nodes: [
      {
        id: "internet",
        label: "Internet",
        icons: ["internet"],
        pill: true,
        at: "[grid-area:1/1/2/4] @2xl:[grid-area:1/1/2/2]",
      },
      {
        id: "vercel",
        label: "Vercel",
        icons: ["vercel"],
        at: "[grid-area:2/2/3/3] @2xl:[grid-area:1/2/2/3]",
      },
      {
        id: "github",
        label: "GitHub",
        icons: ["github"],
        at: "[grid-area:3/2/4/3] @2xl:[grid-area:1/3/2/4]",
      },
      {
        id: "react",
        label: "React",
        icons: ["react"],
        at: "[grid-area:4/2/5/3] @2xl:[grid-area:1/4/2/5]",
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
  },
} satisfies Record<string, Diagram>;

export type DiagramId = keyof typeof diagrams;
