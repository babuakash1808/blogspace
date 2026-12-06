const Auth = (() => {
  let currentUser = null;

  function getUser() {
    return currentUser;
  }

  function setUser(user) {
    currentUser = user;
    updateAuthUI();
  }

  function updateAuthUI() {
    const guestNav = document.getElementById("guest-nav");
    const userNav = document.getElementById("user-nav");

    document.querySelectorAll(".auth-only").forEach((el) => {
      el.classList.toggle("hidden", !currentUser);
    });

    if (currentUser) {
      guestNav.classList.add("hidden");
      userNav.classList.remove("hidden");
      document.getElementById("nav-user-name").textContent = currentUser.name;
    } else {
      guestNav.classList.remove("hidden");
      userNav.classList.add("hidden");
    }
  }

  function showAuthMode(mode) {
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const heading = document.getElementById("auth-heading");
    const sub = document.getElementById("auth-sub");

    if (mode === "register") {
      loginForm.classList.add("hidden");
      registerForm.classList.remove("hidden");
      heading.textContent = "Create Your Account";
      sub.textContent = "Join BlogSpace to publish and engage";
    } else {
      registerForm.classList.add("hidden");
      loginForm.classList.remove("hidden");
      heading.textContent = "Sign In to BlogSpace";
      sub.textContent = "Enter your credentials to publish and comment";
    }
  }

  function init() {
    document.getElementById("switch-to-register").addEventListener("click", (e) => {
      e.preventDefault();
      showAuthMode("register");
    });

    document.getElementById("switch-to-login").addEventListener("click", (e) => {
      e.preventDefault();
      showAuthMode("login");
    });

    // Login Form
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      try {
        App.setLoading(true);
        const res = await API.login({ email, password });
        setUser(res.user);
        e.target.reset();
        App.toast(`Welcome back, ${res.user.name}!`, "success");
        App.switchView("home");
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });

    // Register Form
    document.getElementById("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirmPassword = document.getElementById("reg-confirm").value;

      if (password !== confirmPassword) {
        App.toast("Passwords do not match", "error");
        return;
      }

      try {
        App.setLoading(true);
        const res = await API.register({ name, email, password, confirmPassword });
        setUser(res.user);
        e.target.reset();
        App.toast("Account created successfully!", "success");
        App.switchView("home");
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });

    // Logout
    document.getElementById("logout-btn").addEventListener("click", async () => {
      try {
        App.setLoading(true);
        await API.logout();
        setUser(null);
        App.toast("Logged out successfully", "success");
        App.switchView("home");
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });
  }

  return {
    init,
    getUser,
    setUser,
    showAuthMode,
  };
})();