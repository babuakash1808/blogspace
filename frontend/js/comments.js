const Comments = (() => {
  let activePostId = null;

  async function loadComments(postId) {
    activePostId = postId;
    const user = Auth.getUser();

    document.getElementById("comment-form").classList.toggle("hidden", !user);
    document.getElementById("comment-login-prompt").classList.toggle("hidden", !!user);

    try {
      const res = await API.getComments(postId);
      const comments = res.data || [];
      document.getElementById("comments-count").textContent = comments.length;
      renderCommentsList(comments);
    } catch (err) {
      App.toast(err.message, "error");
    }
  }

  function renderCommentsList(comments) {
    const list = document.getElementById("comments-list");
    list.innerHTML = "";
    const currentUser = Auth.getUser();

    if (comments.length === 0) {
      const p = document.createElement("p");
      p.style.color = "var(--text-subtle)";
      p.style.fontSize = "0.9rem";
      p.textContent = "No comments yet. Be the first to share your thoughts!";
      list.appendChild(p);
      return;
    }

    comments.forEach((comment) => {
      const item = document.createElement("div");
      item.className = "comment-item";

      const header = document.createElement("div");
      header.className = "comment-header";

      const authorSpan = document.createElement("span");
      authorSpan.className = "comment-author";
      authorSpan.textContent = comment.author ? comment.author.name : "Member";

      const dateSpan = document.createElement("span");
      dateSpan.className = "comment-date";
      dateSpan.textContent = new Date(comment.createdAt).toLocaleString();

      header.appendChild(authorSpan);
      header.appendChild(dateSpan);

      const textP = document.createElement("p");
      textP.className = "comment-text";
      textP.textContent = comment.text; // Safe against XSS

      item.appendChild(header);
      item.appendChild(textP);

      // Show Edit / Delete only if current user owns the comment
      if (
        currentUser &&
        comment.author &&
        comment.author._id === currentUser.id
      ) {
        const actions = document.createElement("div");
        actions.className = "comment-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-outline btn-sm";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startInlineEdit(item, comment, textP, actions));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-danger btn-sm";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async () => {
          if (!window.confirm("Delete this comment?")) return;
          try {
            App.setLoading(true);
            await API.deleteComment(comment._id);
            App.toast("Comment deleted", "success");
            loadComments(activePostId);
          } catch (err) {
            App.toast(err.message, "error");
          } finally {
            App.setLoading(false);
          }
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        item.appendChild(actions);
      }

      list.appendChild(item);
    });
  }

  function startInlineEdit(container, comment, textP, actionsDiv) {
    textP.classList.add("hidden");
    actionsDiv.classList.add("hidden");

    const editBox = document.createElement("div");
    editBox.className = "mt-12";

    const textarea = document.createElement("textarea");
    textarea.rows = 3;
    textarea.value = comment.text;

    const btnRow = document.createElement("div");
    btnRow.className = "comment-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-primary btn-sm";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", async () => {
      const updatedText = textarea.value.trim();
      if (!updatedText) {
        App.toast("Comment cannot be empty", "error");
        return;
      }
      try {
        App.setLoading(true);
        await API.updateComment(comment._id, { text: updatedText });
        App.toast("Comment updated", "success");
        loadComments(activePostId);
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-outline btn-sm";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      editBox.remove();
      textP.classList.remove("hidden");
      actionsDiv.classList.remove("hidden");
    });

    btnRow.appendChild(saveBtn);
    btnRow.appendChild(cancelBtn);
    editBox.appendChild(textarea);
    editBox.appendChild(btnRow);
    container.appendChild(editBox);
  }

  function init() {
    document.getElementById("comment-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("comment-input");
      const text = input.value.trim();

      if (!text || !activePostId) return;

      try {
        App.setLoading(true);
        await API.addComment(activePostId, { text });
        input.value = "";
        App.toast("Comment posted!", "success");
        loadComments(activePostId);
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        App.setLoading(false);
      }
    });
  }

  return {
    init,
    loadComments,
  };
})();