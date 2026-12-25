import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { diagrams, type DiagramId } from "./data/diagrams";

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "2026-11처럼 적는다");
const diagramId = z.enum(Object.keys(diagrams) as [DiagramId, ...DiagramId[]]);

/** 회사 선: 회사에서 맡은 일과 그 전의 학교 */
const jobs = defineCollection({
  loader: glob({ base: "./src/content/jobs", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    start: yearMonth,
    ongoing: z.boolean().default(false),
    /** work는 맡은 일, milestone은 입사나 입학처럼 한 번 있는 일 */
    kind: z.enum(["work", "milestone"]).default("work"),
  }),
});

/** 퇴근 후 선: 직접 만든 것과 따로 공부한 것 */
const works = defineCollection({
  loader: glob({ base: "./src/content/works", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    start: yearMonth,
    end: yearMonth.optional(),
    ongoing: z.boolean().default(false),
    summary: z.string(),
    tech: z.array(z.string()).default([]),
    link: z.object({ label: z.string(), url: z.url() }).optional(),
    /** 있으면 /work/{id} 상세 페이지를 만든다 */
    page: z
      .object({
        description: z.string(),
        diagrams: z.array(
          z.object({
            id: diagramId,
            title: z.string(),
            request: z.string(),
            deploy: z.string(),
          })
        ),
      })
      .optional(),
    /** 상세 페이지가 없는 항목이 다른 상세 페이지를 가리킬 때 */
    seeAlso: z.string().optional(),
  }),
});

export const collections = { jobs, works };
