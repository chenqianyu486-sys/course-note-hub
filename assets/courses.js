/* Shared course catalog for Course Note Hub.
 * Add new courses/notes here to sync the homepage, search, category filter, and in-note switcher.
 */
window.COURSE_HUB_CATALOG = [
  {
    id: "ode",
    category: "数学",
    course: "常微分方程",
    title: "常微分方程 课程笔记",
    shortTitle: "常微分方程 笔记",
    path: "notes/ode.html",
    date: "2026-12-05",
    summary: "初等积分法、线性微分方程、复习要点整合与 6 道综合复习题",
    sections: [
      { label: "1 初等积分法", hash: "#sec-1" },
      { label: "2 线性微分方程", hash: "#sec-2" },
      { label: "3 复习要点整合", hash: "#sec-3" },
      { label: "4 复习题", hash: "#sec-4" }
    ]
  },
  {
    id: "physics-1",
    category: "物理",
    course: "大学物理（甲）Ⅰ",
    title: "大学物理（甲）Ⅰ 课程笔记",
    shortTitle: "大学物理（甲）Ⅰ 笔记",
    path: "notes/physics-1.html",
    date: "2026-12-05",
    summary: "质点力学、刚体力学、理想流体、狭义相对论、机械振动与波动、气体动理论及热力学基础（含三次习题课）",
    sections: [
      { label: "1 质点力学与守恒定律", hash: "#sec-1" },
      { label: "2 刚体力学", hash: "#sec-2" },
      { label: "3 理想流体力学", hash: "#sec-3" },
      { label: "4 狭义相对论", hash: "#sec-4" },
      { label: "5 机械振动与机械波", hash: "#sec-5" },
      { label: "6 气体动理论", hash: "#sec-6" },
      { label: "7 热力学基础", hash: "#sec-7" }
    ]
  },
  {
    id: "complex-analysis",
    category: "数学",
    course: "复变函数与积分变换",
    title: "复变函数与积分变换 课程笔记",
    shortTitle: "复变函数与积分变换 笔记",
    path: "notes/complex-analysis.html",
    date: "2026-12-05",
    summary: "复数与复平面、解析性与调和函数、初等解析函数、柯西积分公式、Taylor/Laurent 级数与奇点、留数及其应用、保角变换、拉普拉斯变换及习题复习",
    sections: [
      { label: "1 复数与复平面", hash: "#sec-1" },
      { label: "2 复变函数、解析性与调和函数", hash: "#sec-2" },
      { label: "3 初等解析函数", hash: "#sec-3" },
      { label: "4 复变函数积分", hash: "#sec-4" },
      { label: "5 级数、零点与孤立奇点", hash: "#sec-5" },
      { label: "6 留数及其应用", hash: "#sec-6" },
      { label: "7 保角变换", hash: "#sec-7" },
      { label: "8 拉普拉斯变换", hash: "#sec-8" },
      { label: "9 作业与期末复习题", hash: "#sec-9" }
    ]
  },
  {
    id: "pde-quiz-review",
    category: "数学",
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
  },
  {
    id: "numerical-analysis",
    category: "数学",
    course: "数值分析方法",
    title: "数值分析方法 课程笔记",
    shortTitle: "数值分析方法 笔记",
    path: "notes/numerical-analysis.html",
    date: "2026-12-05",
    summary: "浮点误差与稳定性、非线性方程与方程组、线性系统直接法与迭代法、幂法与反幂法、插值样条与逼近、数值微积分与 ODE 初值问题及作业精选",
    sections: [
      { label: "1 数值基础与非线性方程求根", hash: "#sec-1" },
      { label: "2 非线性方程组", hash: "#sec-2" },
      { label: "3 线性方程组求解", hash: "#sec-3" },
      { label: "4 特征值数值求解", hash: "#sec-4" },
      { label: "5 插值与函数逼近", hash: "#sec-5" },
      { label: "6 数值微积分与常微分方程初值问题", hash: "#sec-6" },
      { label: "7 作业精选", hash: "#sec-7" }
    ]
  },
  {
    id: "calculus-1",
    category: "数学",
    course: "微积分（甲）Ⅰ",
    title: "微积分（甲）Ⅰ 课程笔记",
    shortTitle: "微积分（甲）Ⅰ 笔记",
    path: "notes/calculus-1.html",
    date: "2026-12-05",
    summary: "函数与三角公式、数列与函数极限、无穷小与连续、导数与高阶导数、中值定理与 Taylor、凹凸曲率、不定积分、定积分应用、广义积分与 Γ 函数",
    sections: [
      { label: "1 函数与三角公式", hash: "#sec-1" },
      { label: "2 数列与函数极限", hash: "#sec-2" },
      { label: "3 无穷小与函数连续", hash: "#sec-3" },
      { label: "4 导数、微分与高阶导数", hash: "#sec-4" },
      { label: "5 中值定理、L'Hôpital 与 Taylor", hash: "#sec-5" },
      { label: "6 凹凸性、渐近线与曲率", hash: "#sec-6" },
      { label: "7 不定积分", hash: "#sec-7" },
      { label: "8 定积分与几何物理应用", hash: "#sec-8" },
      { label: "9 广义积分与 Γ 函数", hash: "#sec-9" }
    ]
  },
  {
    id: "calculus-2",
    category: "数学",
    course: "微积分（甲）Ⅱ",
    title: "微积分（甲）Ⅱ 课程笔记",
    shortTitle: "微积分（甲）Ⅱ 笔记",
    path: "notes/calculus-2.html",
    date: "2026-12-05",
    summary: "数项与函数项级数、幂级数与傅里叶级数、矢量代数与空间解析几何、多元函数微分学、二重与三重积分、曲线曲面积分与三大公式",
    sections: [
      { label: "1 数项级数与函数项级数", hash: "#sec-1" },
      { label: "2 幂级数与傅里叶级数", hash: "#sec-2" },
      { label: "3 矢量代数与空间解析几何", hash: "#sec-3" },
      { label: "4 多元函数微分学", hash: "#sec-4" },
      { label: "5 二重积分与三重积分", hash: "#sec-5" },
      { label: "6 曲线曲面积分与三大公式", hash: "#sec-6" }
    ]
  },
  {
    id: "linear-algebra",
    category: "数学",
    course: "线性代数（甲）",
    title: "线性代数（甲） 课程笔记",
    shortTitle: "线性代数（甲） 笔记",
    path: "notes/linear-algebra.html",
    date: "2026-12-05",
    summary: "方程组与行列式、矩阵运算与秩、线性空间与基变换、解空间、欧氏空间与正交阵、特征值与实对称阵、二次型与正定性、考前速查与真题",
    sections: [
      { label: "1 线性方程组与行列式", hash: "#sec-1" },
      { label: "2 矩阵运算、分块矩阵与秩", hash: "#sec-2" },
      { label: "3 线性空间、向量组与基变换", hash: "#sec-3" },
      { label: "4 行秩、列秩与解空间", hash: "#sec-4" },
      { label: "5 欧氏空间与正交矩阵", hash: "#sec-5" },
      { label: "6 特征值、相似对角化与实对称阵", hash: "#sec-6" },
      { label: "7 二次型、惯性定理与正定性", hash: "#sec-7" },
      { label: "8 考前速查要点", hash: "#sec-8" },
      { label: "9 历年真题精选", hash: "#sec-9" }
    ]
  },
  {
    id: "c-programming",
    category: "计算机",
    course: "C 语言程序设计基础",
    title: "C 语言程序设计基础 课程笔记",
    shortTitle: "C 语言程序设计基础",
    path: "notes/c-programming.html",
    date: "2026-12-05",
    summary: "数据类型与补码截断、15 级运算符优先级、预处理与作用域、指针/数组与 typedef、字符串与文件 I/O、动态内存与单向链表、经典算法与程序案例",
    sections: [
      { label: "1 数据类型与编码", hash: "#sec-1" },
      { label: "2 运算符与流程控制", hash: "#sec-2" },
      { label: "3 预处理与变量作用域", hash: "#sec-3" },
      { label: "4 指针、数组与 typedef", hash: "#sec-4" },
      { label: "5 字符串与文件 I/O", hash: "#sec-5" },
      { label: "6 动态内存与单向链表", hash: "#sec-6" },
      { label: "7 经典算法与程序案例", hash: "#sec-7" }
    ]
  }
];
