/**
 * 고른 밝기를 화면이 그려지기 전에 적용한다. 늦으면 흰 화면이 번쩍인다.
 * 고르기 전에는 기기 설정과 상관없이 밝은 화면이다.
 * astro.config.mjs가 이 글자의 해시를 CSP에 넣으므로 한곳에서만 관리한다.
 */
export const themeInit =
  'try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch{}';
