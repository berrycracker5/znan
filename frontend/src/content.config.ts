import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { diagrams, type DiagramId } from "./data/diagrams";

const diagramId = z.enum(Object.keys(diagrams) as [DiagramId, ...DiagramId[]]);

/** Experience. start가 빠른 것부터 위에 놓인다 */
const jobs = defineCollection({
  loader: glob({ base: "./src/content/jobs", pattern: "*.md" }),
  schema: ({ image }) =>
    z.object({
      start: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "2026-11처럼 적는다"),
      /** 큰 제목. 회사 안에서 맡은 프로젝트에는 적지 않는다 */
      title: z.string().optional(),
      logo: image(),
      /** 흰 바탕 로고에 얇은 테두리를 두른다 */
      logoBorder: z.boolean().default(false),
    }),
});

/** Projects. order가 큰 것부터 위에 놓인다 */
const works = defineCollection({
  loader: glob({ base: "./src/content/works", pattern: "*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      period: z.string(),
      logo: image(),
      /** 로고 크기와 모서리를 다듬는 Tailwind 클래스 */
      logoClass: z.string().optional(),
      tech: z.array(z.string()),
      visit: z.url().optional(),
      diagram: diagramId.optional(),
      /** 구성도 아래 설명. 한 줄이 한 문단이다 */
      design: z.array(z.string()).default([]),
    }),
});

export const collections = { jobs, works };
