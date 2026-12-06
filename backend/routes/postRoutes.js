const express = require("express");
const {
  getPosts,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postController");
const {
  getCommentsByPost,
  addComment,
} = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getPosts);
router.get("/my-posts", protect, getMyPosts);
router.post("/", protect, createPost);

router
  .route("/:id")
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

// Nested comment endpoints per REST specification
router
  .route("/:postId/comments")
  .get(getCommentsByPost)
  .post(protect, addComment);

module.exports = router;