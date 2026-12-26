(() => {
  const $ = (selector) => document.querySelector(selector);
  const list = $("#comment-list");
  const form = $("#guestbook-form");
  if (!list || !form) return;
  const status = $("#live-status");
  const count = $("#comment-count");
  const feedback = $("#form-feedback");
  const submit = $("#submit-message");
  const nameInput = $("#guest-name");
  const messageInput = $("#guest-message");
  const charCount = $("#char-count");
  let newestId = 0;
  let adminToken = "";
  let refreshBusy = false;

  const escapeText = (value) => String(value ?? "");
  const dateText = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "时间未知" : new Intl.DateTimeFormat("zh-CN", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit"
    }).format(date);
  };
  const setFeedback = (message, error = false) => {
    feedback.textContent = message;
    feedback.classList.toggle("is-error", error);
  };
  const makeComment = (comment) => {
    const article = document.createElement("article");
    article.className = "comment-card";
    article.dataset.id = String(comment.id);
    const top = document.createElement("div");
    top.className = "comment-top";
    const identity = document.createElement("div");
    identity.className = "comment-identity";
    const avatar = document.createElement("span");
    avatar.className = "comment-avatar";
    avatar.textContent = (escapeText(comment.nickname).trim().charAt(0) || "访").toUpperCase();
    const name = document.createElement("strong");
    name.textContent = escapeText(comment.nickname);
    identity.append(avatar, name);
    const time = document.createElement("time");
    time.dateTime = escapeText(comment.created_at);
    time.textContent = dateText(comment.created_at);
    top.append(identity, time);
    const body = document.createElement("p");
    body.className = "comment-content";
    body.textContent = escapeText(comment.content);
    article.append(top, body);
    if (comment.reply) {
      const reply = document.createElement("div");
      reply.className = "owner-reply";
      const label = document.createElement("strong");
      label.textContent = "HantKorea 回复";
      const text = document.createElement("p");
      text.textContent = escapeText(comment.reply);
      reply.append(label, text);
      article.append(reply);
    }
    if (adminToken) {
      const controls = document.createElement("div");
      controls.className = "admin-comment-actions";
      const replyButton = document.createElement("button");
      replyButton.type = "button";
      replyButton.className = "quiet-action";
      replyButton.textContent = comment.reply ? "修改回复" : "回复";
      replyButton.addEventListener("click", () => {
        const replyText = window.prompt("输入站长回复（留空则取消）：", comment.reply || "");
        if (replyText === null) return;
        manageComment("reply", comment.id, replyText);
      });
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "quiet-action danger";
      deleteButton.textContent = "删除";
      deleteButton.addEventListener("click", () => {
        if (window.confirm("确定删除这条留言？此操作不可撤销。")) manageComment("delete", comment.id);
      });
      controls.append(replyButton, deleteButton);
      article.append(controls);
    }
    return article;
  };

  async function loadComments(silent = false) {
    if (refreshBusy) return;
    refreshBusy = true;
    try {
      const response = await fetch("/api/guestbook", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "留言服务暂不可用");
      const comments = Array.isArray(data.comments) ? data.comments : [];
      newestId = comments.reduce((max, item) => Math.max(max, Number(item.id) || 0), newestId);
      count.textContent = `共 ${data.total ?? comments.length} 条`;
      status.textContent = "实时更新已连接";
      status.classList.remove("is-error");
      if (!silent || list.dataset.initialized !== "true" || comments.some((item) => Number(item.id) > Number(list.dataset.newest || 0))) {
        list.replaceChildren();
        if (!comments.length) {
          const empty = document.createElement("div");
          empty.className = "empty-state";
          empty.textContent = "还没有留言。来留下第一条吧！";
          list.append(empty);
        } else {
          comments.forEach((comment) => list.append(makeComment(comment)));
        }
        list.dataset.initialized = "true";
        list.dataset.newest = String(newestId);
      }
    } catch (error) {
      status.textContent = "暂时无法连接留言服务";
      status.classList.add("is-error");
      if (!silent) {
        list.replaceChildren();
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = error.message || "加载失败，请稍后重试。";
        list.append(empty);
      }
    } finally {
      refreshBusy = false;
    }
  }

  async function manageComment(action, id, reply = "") {
    if (!adminToken) return;
    try {
      const response = await fetch("/api/guestbook/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` },
        body: JSON.stringify({ action, id, reply })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "操作失败");
      $("#admin-status").textContent = action === "delete" ? "留言已删除。" : "站长回复已保存。";
      await loadComments();
    } catch (error) {
      $("#admin-status").textContent = error.message || "管理操作失败。";
    }
  }

  messageInput.addEventListener("input", () => {
    charCount.textContent = `${messageInput.value.length} / 500`;
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nickname = nameInput.value.trim();
    const content = messageInput.value.trim();
    if (!nickname || !content) return setFeedback("请填写昵称和留言内容。", true);
    submit.disabled = true;
    submit.textContent = "正在发布…";
    setFeedback("正在安全提交留言…");
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, content, website: form.elements.website.value })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "发布失败，请稍后再试。");
      form.reset();
      charCount.textContent = "0 / 500";
      setFeedback("发布成功！你的留言已公开显示。");
      await loadComments();
    } catch (error) {
      setFeedback(error.message || "发布失败，请稍后再试。", true);
    } finally {
      submit.disabled = false;
      submit.textContent = "发布留言 ↗";
    }
  });
  $("#refresh-comments").addEventListener("click", () => loadComments());
  $("#admin-login").addEventListener("click", async () => {
    const token = $("#admin-token").value.trim();
    if (!token) {
      $("#admin-status").textContent = "请先输入管理员令牌。";
      return;
    }
    try {
      const response = await fetch("/api/guestbook/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ action: "verify" })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "验证失败");
      adminToken = token;
      $("#admin-status").textContent = "验证成功：管理功能已启用（仅保存在当前页面内存中）。";
      $("#admin-login").hidden = true;
      $("#admin-logout").hidden = false;
      $("#admin-token").value = "";
      await loadComments();
    } catch (error) {
      $("#admin-status").textContent = error.message || "验证失败。";
    }
  });
  $("#admin-logout").addEventListener("click", () => {
    adminToken = "";
    $("#admin-login").hidden = false;
    $("#admin-logout").hidden = true;
    $("#admin-status").textContent = "已退出管理模式。";
    loadComments();
  });

  loadComments();
  window.setInterval(() => loadComments(true), 8000);
})();