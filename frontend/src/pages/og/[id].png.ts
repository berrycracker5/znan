import { getCollection } from "astro:content";
import type { APIRoute, GetStaticPaths } from "astro";
import { profile } from "../../data/profile";
import { type Card, drawCard } from "../../lib/og";
import { period } from "../../lib/period";

/** 링크를 공유할 때 보이는 이미지. 페이지마다 빌드할 때 한 장씩 그린다 */
export const getStaticPaths = (async () => {
  const works = await getCollection("works", ({ data }) => data.page);
  const cards: [string, Card][] = [
    ["home", { kind: "home" }],
    [
      "resume",
      {
        kind: "page",
        line: "day",
        title: "이력서",
        when: `${profile.name}, ${profile.role}`,
        text: `${profile.day}\n${profile.evening}`,
      },
    ],
    ...works.map(({ id, data }): [string, Card] => [
      id,
      {
        kind: "page",
        line: "eve",
        title: data.title,
        when: period(data.start, data.end, data.ongoing),
        text: data.summary,
      },
    ]),
  ];
  return cards.map(([id, card]) => ({ params: { id }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ card: Card }> = async ({ props }) =>
  new Response(new Uint8Array(await drawCard(props.card)), {
    headers: { "Content-Type": "image/png" },
  });
