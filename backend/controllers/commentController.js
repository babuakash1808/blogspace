const Comment = require("../models/Comment");
const Post = require("../models/Post");

// GET /api/posts/:postId/comments
const getCommentsByPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    const comments = await Comment.find({ post: req.params.postId })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/posts/:postId/comments
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      res.status(400);
      throw new Error("Comment cannot be empty");
    }

    const post = await Post.findById(req.params.postId);
    if (!post) {
      res.status(404);
      throw new Error("Cannot comment on a nonexistent post");
    }

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      text: text.trim(),
    });

    const populated = await comment.populate("author", "name email");

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/comments/:id
const updateComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      res.status(400);
      throw new Error("Comment cannot be empty");
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      res.status(404);
      throw new Error("Comment not found");
    }

    // Strict ownership verification
    if (comment.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to edit this comment");
    }

    comment.text = text.trim();
    const updated = await comment.save();
    const populated = await updated.populate("author", "name email");

    res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/comments/:id
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      res.status(404);
      throw new Error("Comment not found");
    }

    // Strict ownership verification
    if (comment.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete this comment");
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCommentsByPost,
  addComment,
  updateComment,
  deleteComment,
};