(() => {
  const translations = {
    zh: {
      "nav.about":"关于","nav.projects":"项目","nav.journal":"记录","nav.contact":"联系",
      "hero.eyebrow":"PERSONAL DIGITAL SPACE · EST. 2026","hero.line1":"探索想法，","hero.line2":"构建可能。","hero.description":"欢迎来到 HantKorea。这里是一个持续生长的个人数字空间，关于代码、创造、学习，以及每一次向前的尝试。","hero.cta":"探索我的项目","hero.secondary":"认识这个空间","hero.meta1":"保持好奇","hero.meta2":"持续创造","hero.meta3":"记录成长","hero.scroll":"向下探索",
      "about.kicker":"ABOUT THIS SPACE","about.title":"一个不断<br><em>进化</em>的个人空间。","about.body":"HantKorea 不只是一个主页，更像一张开放的数字工作台。它将逐步收录正在进行的项目、技术探索、算法学习笔记与值得留下的灵感。","about.p1":"以好奇心开始","about.p2":"用代码把想法变成现实","about.p3":"让每次迭代都有意义",
      "projects.kicker":"SELECTED WORK","projects.title":"项目与创造","projects.note":"从想法出发，持续构建。","projects.skybound":"飞行模拟与交互体验探索。围绕飞行操控、物理反馈和多种游戏模式持续迭代。","projects.cgptt":"竞赛编程知识库，整理 C++ 常用模板、算法题解与学习笔记。","projects.website":"个人网站本身也是一个持续打磨的项目：轻量、快速、双语，并面向全球访问。",
      "journal.kicker":"FIELD NOTES","journal.title":"学习与记录","journal.note":"值得思考的，都值得记录。","journal.one":"算法与数据结构","journal.oneSub":"从基础到进阶 · C++ / OI","journal.two":"工程与开发实践","journal.twoSub":"工具链、系统配置与项目迭代","journal.three":"灵感与实验","journal.threeSub":"新想法、小实验与过程记录",
      "contact.kicker":"GET IN TOUCH","contact.title":"每个好想法，<br><span class=\"gradient-text\">都值得开始。</span>","contact.body":"欢迎探索我的开源项目，也欢迎交流技术、分享想法。未来还在构建中。","contact.cta":"访问 GitHub","footer.copy":"保持好奇，持续创造。"
    },
    en: {
      "nav.about":"About","nav.projects":"Projects","nav.journal":"Journal","nav.contact":"Contact",
      "hero.eyebrow":"PERSONAL DIGITAL SPACE · EST. 2026","hero.line1":"Explore ideas,","hero.line2":"build what’s next.","hero.description":"Welcome to HantKorea — a growing digital space for code, creativity, learning, and every experiment that moves things forward.","hero.cta":"Explore projects","hero.secondary":"About this space","hero.meta1":"Stay curious","hero.meta2":"Keep creating","hero.meta3":"Track progress","hero.scroll":"SCROLL TO EXPLORE",
      "about.kicker":"ABOUT THIS SPACE","about.title":"A personal space<br>in constant <em>evolution.</em>","about.body":"HantKorea is more than a homepage. It is an open digital workbench for projects in progress, technical explorations, algorithm notes, and ideas worth keeping.","about.p1":"Start with curiosity","about.p2":"Turn ideas into reality with code","about.p3":"Make every iteration count",
      "projects.kicker":"SELECTED WORK","projects.title":"Projects & creations","projects.note":"Ideas become things through iteration.","projects.skybound":"An exploration of flight simulation and interaction, evolving through flight controls, physical feedback, and varied game modes.","projects.cgptt":"A competitive programming knowledge base for C++ templates, algorithm solutions, and learning notes.","projects.website":"This website is a project in its own right: lightweight, fast, bilingual, and built for a global audience.",
      "journal.kicker":"FIELD NOTES","journal.title":"Learning & notes","journal.note":"Good questions deserve to be documented.","journal.one":"Algorithms & data structures","journal.oneSub":"From fundamentals to advanced · C++ / OI","journal.two":"Engineering & development","journal.twoSub":"Toolchains, system setup, and iteration","journal.three":"Ideas & experiments","journal.threeSub":"New concepts, small experiments, and notes",
      "contact.kicker":"GET IN TOUCH","contact.title":"Every good idea<br><span class=\"gradient-text\">deserves a start.</span>","contact.body":"Explore my open-source work, exchange technical ideas, or simply say hello. The future is still being built.","contact.cta":"Visit GitHub","footer.copy":"Stay curious. Keep creating."
    }
  };
  let language = "zh";
  const langButton = document.getElementById("language-toggle");
  const nav = document.getElementById("site-nav");
  const menu = document.getElementById("menu-toggle");
  const toast = document.getElementById("toast");
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach(node => {
      const value = translations[next][node.dataset.i18n];
      if (value !== undefined) node.innerHTML = value;
    });
    langButton.textContent = next === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", next === "zh" ? "Switch to English" : "切换为中文");
    try { localStorage.setItem("hk-language", next); } catch (_) {}
  }
  langButton.addEventListener("click", () => setLanguage(language === "zh" ? "en" : "zh"));
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
  }));
  document.getElementById("year").textContent = String(new Date().getFullYear());
  try {
    const saved = localStorage.getItem("hk-language");
    if (saved === "en") setLanguage("en");
  } catch (_) {}
  const revealTargets = document.querySelectorAll(".intro-grid,.project-card,.journal-item,.contact-panel");
  revealTargets.forEach(node => node.classList.add("reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    revealTargets.forEach(node => observer.observe(node));
  } else {
    revealTargets.forEach(node => node.classList.add("visible"));
  }
})();