/* Shared course catalog for Course Note Hub.
 * Add new courses/notes here to sync the homepage, search, chapter jump, and in-note switcher.
 */
window.COURSE_HUB_CATALOG = [
  {
    id: "pde-quiz-review",
    course: "偏微分方程",
    title: "偏微分方程（PDE）小测复习手册",
    shortTitle: "PDE 小测复习手册",
    path: "notes/pde-quiz-review.html",
    date: "2026-12-05",
    summary: "莱布尼茨公式、化标准型、行波法、分离变量、ODE 级数解、Bessel 与 Legendre 方程",
    sections: [
      { label: "1 莱布尼茨公式", hash: "#sec-1" },
      { label: "2 叠加原理与化标准型", hash: "#sec-2" },
      { label: "3 行波法与延拓法", hash: "#sec-3" },
      { label: "4 分离变量法与共振", hash: "#sec-4" },
      { label: "5 ODE 级数解", hash: "#sec-5" },
      { label: "6 Bessel 与 Legendre", hash: "#sec-6" },
      { label: "7 要点核对与自测题", hash: "#sec-7" }
    ]
  }
];
