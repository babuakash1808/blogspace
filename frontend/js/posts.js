const Posts = (() => {
  let explorePage = 1;

  function createPostCard(post, showManageControls = false) {
    const card = document.createElement("article");
    card.className = "blog-card";

    if (post.featuredImage) {
      const img = document.createElement("img");
      img.className = "blog-card-img";
      img.src = post.featuredImage;
      img.alt = post.title;
      img.loading = "lazy";
      img.onerror = function () {
        this.style.display = "none";
      };
      card.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "blog-card-body";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = post.category;

    const title = document.createElement("h3");
    title.className = "blog-card-title";
    title.textContent = post.title;

    const excerpt = document.createElement("p");
    excerpt.className = "blog-card-excerpt";
    excerpt.textContent = post.excerpt;

    const footer = document.createElement("div");
    footer.className = "blog-card-footer";

    const meta = document.createElement("span");
    const authorName = post.author ? post.author.name : "Author";
    const dateStr = new Date(post.createdAt).toLocaleDateString();
    meta.textContent = `${authorName} • ${dateStr}`;

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "6px";

    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.className = "btn btn-outline btn-sm";
    readBtn.textContent = "Read More";
    readBtn.addEventListener("click", () => openPostDetails(post._id));
    actions.appendChild(readBtn);

    if (showManageControls) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-outline btn-sm";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openEditorForEdit(post));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => handleDeletePost(post._id));

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
    }

    footer.appendChild(meta);
    footer.appendChild(actions);

    body.appendChild(badge);
    body.appendChild(title);
    body.appendChild(excerpt);
    body.appendChild(footer);

    card.appendChild(body);
    return card;
  }

  async function loadHomeFeed() {
    try {
      const res = await API.getPosts({ page: 1, limit: 6 });
      const grid = document.getElementById("home-posts-grid");
      grid.innerHTML = "";
      (res.data || []).forEach((post) => grid.appendChild(createPostCard(post)));
    } catch (err) {
      console.error("Home feed load error:", err.message);
    }
  }

  async function loadExploreFeed(reset = true) {
    if (reset) explorePage = 1;

    const search = document.getElementById("search-input").value.trim();
    const category = document.getElementById("category-filter").value;

    try {
      App.setLoading(true);
      const res = await API.getPosts({
        search,
        category,
        page: explorePage,
        limit: 6,
      });

      const grid = document.getElementById("explore-posts-grid");
      const empty = document.getElementById("explore-empty");
      const loadMoreBtn = document.getElementById("load-more-btn");

      if (reset) grid.innerHTML = "";

      const posts = res.data || [];
      if (reset && posts.length === 0) {
        empty.classList.remove("hidden");
      } else {
        empty.classList.add("hidden");
        posts.forEach((p) => grid.appendChild(createPostCard(p)));
      }

      loadMoreBtn.classList.toggle("hidden", !res.hasMore);
    } catch (err) {
      App.toast(err.message, "error");
    } finally {
      App.setLoading(false);
    }
  }

  async function openPostDetails(postId) {
    try {
      App.setLoading(true);
      const res = await API.getPostById(postId);
      const post = res.data;
      const currentUser = Auth.getUser();

      const container = document.getElementById("article-container");
      container.innerHTML = "";

      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = post.category;

      const title = document.createElement("h1");
      title.className = "article-title";
      title.textContent = post.title;

      const meta = document.createElement("div");
      meta.className = "article-meta";

      const authorInfo = document.createElement("span");
      const authorName = post.author ? post.author.name : "Author";
      authorInfo.textContent = `By ${authorName} • Published ${new Date(post.createdAt).toLocaleDateString()}`;
      meta.appendChild(authorInfo);

      // Author controls if logged in user owns the post
      if (currentUser && post.author && post.author._id === currentUser.id) {
        const ownerBtns = document.createElement("div");
        ownerBtns.style.display = "flex";
        ownerBtns.style.gap = "8px";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-outline btn-sm";
        editBtn.textContent = "Edit Post";
        editBtn.addEventListener("click", () => openEditorForEdit(post));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-danger btn-sm";
        delBtn.textContent = "Delete Post";
        delBtn.addEventListener("click", () => handleDeletePost(post._id, true));

        ownerBtns.appendChild(editBtn);
        ownerBtns.appendChild(delBtn);
        meta.appendChild(ownerBtns);
      }

      container.appendChild(badge);
      container.appendChild(title);
      container.appendChild(meta);

      if (post.featuredImage) {
        const img = document.createElement("img");
        img.className = "article-hero-img";
        img.src = post.featuredImage;
        img.alt = post.title;
        container.appendChild(img);
      }

      const body = document.createElement("div");
      body.className = "article-body";
      body.textContent = post.content;
      container.appendChild(body);

      App.switchView("post-detail");
      await Comments.loadComments(post._id);
    } catch (err) {
      App.toast(err.message, "error");
    } finally {
      App.setLoading(false);
    }
  }

  function openEditorForCreate() {
    document.getElementById("post-form").reset();
    document.getElementById("edit-post-id").value = "";
    document.getElementById("editor-heading").textContent = "Write a New Article";
    document.getElementById("publish-post-btn").textContent = "Publish Article";
    updatePreview();
    App.switchView("editor");
  }

  function openEditorForEdit(post) {
    document.getElementById("edit-post-id").value = post._id;
    document.getElementById("post-title").value = post.title;
    document.getElementById("post-category").value = post.category;
    document.getElementById("post-image").value = post.featuredImage || "";
    document.getElementById("post-excerpt").value = post.excerpt || "";
    document.getElementById("post-content").value = post.content;
    document.getElementById("editor-heading").textContent = "Edit Article";
    document.getElementById("publish-post-btn").textContent = "Save Changes";
    updatePreview();
    App.switchView("editor");
  }

  async function handleDeletePost(postId, redirectToFeed = false) {
    if (!window.confirm("Are you sure you want to delete this article and all its comments?")) {
      return;
    }

    try {
      App.setLoading(true);
      await API.deletePost(postId);
      App.toast("Article deleted successfully", "success");
      if (redirectToFeed) {
        App.switchView("explore");
      } else {
        loadMyBlogs();
      }
    } catch (err) {
      App.toast(err.message, "error");
    } finally {
      App.setLoading(false);
    }
  }

  async function loadMyBlogs() {
    try {
      App.setLoading(true);
      const res = await API.getMyPosts();
      const posts = res.data || [];

      const grid = document.getElementById("my-blogs-grid");
      const empty = document.getElementById("my-blogs-empty");
      grid.innerHTML = "";

      if (posts.length === 0) {
        empty.classList.remove("hidden");
      } else {
        empty.classList.add("hidden");
        posts.forEach((p) => grid.appendChild(createPostCard(p, true)));
      }
    } catch (err) {
      App.toast(err.message, "error");
    } finally {
      App.setLoading(false);
    }
  }

  async function loadUserProfile() {
    const user = Auth.getUser();
    if (!user) return;

    document.getElementById("profile-avatar").textContent = user.name.charAt(0).toUpperCase();
    document.getElementById("profile-name").textContent = user.name;
    document.getElementById("profile-email").textContent = user.email;
    document.getElementById("profile-joined").textContent = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString()
      : "Active Member";

    try {
      const res = await API.getMyPosts();
      const posts = res.data || [];
      document.getElementById("profile-post-count").textContent = posts.length;

      const list = document.getElementById("profile-posts-list");
      list.innerHTML = "";

      if (posts.length === 0) {
        list.innerHTML = `<p style="color: var(--text-muted);">No articles published yet.</p>`;
        return;
      }

      posts.forEach((post) => {
        const row = document.createElement("div");
        row.className = "card";
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.padding = "16px 20px";

        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = post.title;
        const sub = document.createElement("div");
        sub.style.fontSize = "0.82rem";
        sub.style.color = "var(--text-subtle)";
        sub.textContent = `${post.category} • ${new Date(post.createdAt).toLocaleDateString()}`;
        info.appendChild(title);
        info.appendChild(sub);

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "btn btn-outline btn-sm";
        openBtn.textContent = "Open";
        openBtn.addEventListener("click", () => openPostDetails(post._id));

        row.appendChild(info);
        row.appendChild(openBtn);
        list.appendChild(row);
      });
    } catch (err) {
      App.toast(err.message, "error");
    }
  }

  function updatePreview() {
    const title = document.getElementById("post-title").value.trim();
    const excerpt = document.getElementById("post-excerpt").value.trim();
    const content = document.getElementById("post-content").value;

    document.getElementById("preview-title").textContent = title || "Untitled Article";
    document.getElementById("preview-excerpt").textContent = excerpt;
    document.getElementById("preview-body").textContent = content;
  }

  function init() {
    // Search & Filters
    let timer;
    document.getElementById("search-input").addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => loadExploreFeed(true), 250);
    });

    document.getElementById("category-filter").addEventListener("change", () => {
      loadExploreFeed(true);
    });

    document.getElementById("clear-filters-btn").addEventListener("click", () => {
      document.getElementById("search-input").value = "";
      document.getElementById("category-filter").value = "All";
      loadExploreFeed(true);
    });

    document.getElementById("load-more-btn").addEventListener("click", () => {
      explorePage++;
      loadExploreFeed(false);
    });

    // Editor Live Preview & Form Submit
    document.getElementById("toggle-preview-btn").addEventListener("click", () => {
      const layout = document.querySelector(".editor-layout");
      const preview = document.getElementById("editor-preview-pane");
      const isHidden = preview.classList.toggle("hidden");
      layout.classList.toggle("split", !isHidden);
      updatePreview();
    });

    ["post-title", "post-excerpt", "post-content"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updatePreview);
    });

    document.getElementById("cancel-edit-btn").addEventListener("click", () => {
      App.switchView("my-blogs");
    });

    document.getElementById("post-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const postId = document.getElementById("edit-post-id").value;
      const payload = {
        title: document.getElementById("post-title").value.trim(),
        category: document.getElementById("post-category").value,
        featuredImage: document.getElementById("post-image").value.trim(),
        excerpt: document.getElementById("post-excerpt").value.trim(),
        content: document.getElementById("post-content").value.trim(),
      };

      if (!payload.title || !payload.content) {
        App.toast("Title and content are required", "error");
        return;
      }

      try {
        App.setLoading(true);
        if (postId) {
          await API.updatePost(postId, payload);
          App.toast("Article updated successfully!", "success");
          openPostDetails(postId);
        } else {
          const res = await API.createPost(payload);
          App.toast("Article published!", "success");
          openPostDetails(res.data._id);
        }
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });
  }

  return {
    init,
    loadHomeFeed,
    loadExploreFeed,
    loadMyBlogs,
    loadUserProfile,
    openEditorForCreate,
  };
})();