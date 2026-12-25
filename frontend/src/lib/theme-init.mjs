/**
 * 고른 밝기를 화면이 그려지기 전에 적용한다. 늦으면 흰 화면이 번쩍인다.
 * astro.config.mjs가 이 글자의 해시를 CSP에 넣으므로 한곳에서만 관리한다.
 */
export const themeInit =
  'try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}';
