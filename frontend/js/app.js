const App = (() => {
  function setLoading(show) {
    document.getElementById("global-loader").classList.toggle("hidden", !show);
  }

  function toast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function switchView(viewName) {
    const user = Auth.getUser();

    // Protect authenticated views
    if (["editor", "my-blogs", "profile"].includes(viewName) && !user) {
      toast("Please sign in to access this feature", "error");
      Auth.showAuthMode("login");
      viewName = "login";
    }

    if (viewName === "register") {
      Auth.showAuthMode("register");
      viewName = "login";
    } else if (viewName === "login") {
      Auth.showAuthMode("login");
    }

    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.add("hidden");
    });

    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.view === viewName);
    });

    // Close mobile menu
    document.getElementById("nav-menu").classList.remove("open");

    // Load view data
    if (viewName === "home") Posts.loadHomeFeed();
    if (viewName === "explore") Posts.loadExploreFeed(true);
    if (viewName === "my-blogs") Posts.loadMyBlogs();
    if (viewName === "profile") Posts.loadUserProfile();

    window.scrollTo(0, 0);
  }

  async function init() {
    document.getElementById("footer-year").textContent = new Date().getFullYear();

    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      document.getElementById("nav-menu").classList.toggle("open");
    });

    document.body.addEventListener("click", (e) => {
      const target = e.target.closest("[data-view]");
      if (target) {
        e.preventDefault();
        const view = target.dataset.view;
        if (view === "editor") {
          Posts.openEditorForCreate();
        } else {
          switchView(view);
        }
      }
    });

    document.getElementById("hero-write-btn").addEventListener("click", () => {
      if (Auth.getUser()) {
        Posts.openEditorForCreate();
      } else {
        switchView("register");
      }
    });

    document.getElementById("my-blogs-new-btn").addEventListener("click", () => {
      Posts.openEditorForCreate();
    });

    Auth.init();
    Posts.init();
    Comments.init();

    // Restore session if cookie exists
    try {
      setLoading(true);
      const res = await API.getMe();
      Auth.setUser(res.user);
    } catch {
      Auth.setUser(null);
    } finally {
      setLoading(false);
    }

    switchView("home");
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    setLoading,
    toast,
    switchView,
  };
})();