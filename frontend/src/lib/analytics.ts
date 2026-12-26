interface Analytics {
  scriptSrc: string;
  viewEndpoint: string;
  eventEndpoint: string;
  sessionEndpoint: string;
}

/** Vercel은 주소를 앞 빗금 없이 준다. 그대로 쓰면 하위 주소에서 깨진다 */
const absolute = (path: string) => path.replace(/^\/?/, "/");

/**
 * 방문 집계(Vercel Web Analytics) 스크립트의 속성. 운영에 배포할 때만 있다.
 * Vercel에서 집계를 꺼도 주소는 들어올 수 있다. 그만 쓸 때는 Base.astro의 스크립트 줄도 지운다.
 */
export function analyticsScript() {
  const { VERCEL_ENV, VERCEL_OBSERVABILITY_CLIENT_CONFIG } = process.env;
  if (VERCEL_ENV !== "production") return;
  const config: { analytics?: Analytics } = JSON.parse(
    VERCEL_OBSERVABILITY_CLIENT_CONFIG ?? "{}"
  );
  if (!config.analytics) return;
  const { scriptSrc, viewEndpoint, eventEndpoint, sessionEndpoint } =
    config.analytics;
  return {
    src: absolute(scriptSrc),
    "data-view-endpoint": absolute(viewEndpoint),
    "data-event-endpoint": absolute(eventEndpoint),
    "data-session-endpoint": absolute(sessionEndpoint),
  };
}
