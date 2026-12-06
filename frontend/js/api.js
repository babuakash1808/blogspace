const API = (() => {
  async function request(endpoint, options = {}) {
    const config = {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
        ...options.headers,
      },
      credentials: "include",
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(`/api${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || "Request failed");
      error.status = response.status;
      throw error;
    }

    return data;
  }

  return {
    // Authentication
    register: (body) => request("/auth/register", { method: "POST", body }),
    login: (body) => request("/auth/login", { method: "POST", body }),
    logout: () => request("/auth/logout", { method: "POST" }),
    getMe: () => request("/auth/me"),

    // Posts
    getPosts: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/posts${query ? `?${query}` : ""}`);
    },
    getMyPosts: () => request("/posts/my-posts"),
    getPostById: (id) => request(`/posts/${id}`),
    createPost: (body) => request("/posts", { method: "POST", body }),
    updatePost: (id, body) => request(`/posts/${id}`, { method: "PUT", body }),
    deletePost: (id) => request(`/posts/${id}`, { method: "DELETE" }),

    // Comments
    getComments: (postId) => request(`/posts/${postId}/comments`),
    addComment: (postId, body) =>
      request(`/posts/${postId}/comments`, { method: "POST", body }),
    updateComment: (id, body) =>
      request(`/comments/${id}`, { method: "PUT", body }),
    deleteComment: (id) => request(`/comments/${id}`, { method: "DELETE" }),
  };
})();