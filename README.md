# course-note-hub

个人课程复习笔记静态网页仓库。

- **在线阅读**：https://chenqianyu486-sys.github.io/course-note-hub/

## 目录结构

```text
.
├── index.html                   # 课程总览主页（课程列表、筛选、声明与模板说明）
├── assets/
│   ├── courses.js               # 全站课程清单（同步主页目录与笔记内课程切换器）
│   ├── lecture.css              # 公共阅读版样式表
│   └── lecture.js               # 公共脚本（KaTeX 渲染、目录导航、课程切换、边注布局）
└── notes/
    ├── ode.html                 # 常微分方程 课程笔记
    ├── physics-1.html           # 大学物理（甲）Ⅰ 课程笔记
    ├── physics-2.html           # 大学物理（甲）Ⅱ 课程笔记
    ├── circuits.html            # 电子电路基础 课程笔记
    ├── complex-analysis.html    # 复变函数与积分变换 课程笔记
    ├── probability.html         # 概率论与数理统计 课程笔记
    ├── pde.html                 # 偏微分方程 课程笔记
    ├── numerical-analysis.html  # 数值分析方法 课程笔记
    ├── calculus-1.html          # 微积分（甲）Ⅰ 课程笔记
    ├── calculus-2.html          # 微积分（甲）Ⅱ 课程笔记
    ├── linear-algebra.html      # 线性代数（甲） 课程笔记
    └── c-programming.html       # C 语言程序设计基础 课程笔记
```

后续新增课程笔记只需两步：
1. 将新讲义 HTML 放入 `notes/` 目录，引用 `../assets/lecture.css`、`../assets/courses.js` 与 `../assets/lecture.js`；
2. 在 `assets/courses.js` 中追加一条课程元数据，主页列表、学科筛选与笔记页侧栏「切换课程」将自动同步。

## 说明

- 本仓库笔记由本人使用 AI 总结个人课程笔记整理生成，可能存在错误，仅供复习参考。
- 模板使用 [chenqianyu486-sys/Lecture-note-html-skill](https://github.com/chenqianyu486-sys/Lecture-note-html-skill)。
