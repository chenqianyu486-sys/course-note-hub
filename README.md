# course-note-hub

个人课程复习笔记静态网页仓库。

- **在线阅读（GitHub Pages）**：https://chenqianyu486-sys.github.io/course-note-hub/

## 目录结构

```text
.
├── index.html                   # 课程总览主页（含免责声明与模板致谢）
├── assets/
│   ├── lecture.css              # 公共阅读版样式表（soft-palette + Tufte 边注）
│   └── lecture.js               # 公共脚本（KaTeX 渲染、目录导航、边注防重叠）
└── notes/
    └── pde-quiz-review.html     # 偏微分方程（PDE）小测复习手册
```

后续新增课程笔记直接放入 `notes/` 目录，引用 `../assets/lecture.css` 与 `../assets/lecture.js`，并在 `index.html` 的课程目录列表中添加入口即可。

## 说明与致谢

- 本仓库笔记由本人使用 AI 总结个人课程笔记整理生成，内容可能存在错误或疏漏，仅供学习复习参考。
- 网页排版与视觉模板致谢：[chenqianyu486-sys/Lecture-note-html-skill](https://github.com/chenqianyu486-sys/Lecture-note-html-skill)。
