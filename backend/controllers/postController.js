const Post = require("../models/Post");
const Comment = require("../models/Comment");

// GET /api/posts (Public feed with pagination, search & category filter)
const getPosts = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 6 } = req.query;
    const query = { status: "Published" };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ title: regex }, { excerpt: regex }, { content: regex }];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(24, Math.max(1, parseInt(limit, 10) || 6));
    const skip = (pageNum - 1) * limitNum;

    const [posts, total] = await Promise.all([
      Post.find(query)
        .populate("author", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Post.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      hasMore: skip + posts.length < total,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/posts/my-posts (Authenticated user's posts)
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/posts/:id (Single post details)
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", "name email");

    if (!post) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/posts (Create blog post)
const createPost = async (req, res, next) => {
  try {
    const { title, excerpt, content, category, featuredImage } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      res.status(400);
      throw new Error("Blog title and content are required");
    }

    const cleanExcerpt =
      excerpt && excerpt.trim()
        ? excerpt.trim()
        : content.trim().slice(0, 160) + (content.trim().length > 160 ? "..." : "");

    const post = await Post.create({
      title: title.trim(),
      excerpt: cleanExcerpt,
      content: content.trim(),
      category: category || "Technology",
      featuredImage: featuredImage ? featuredImage.trim() : "",
      author: req.user._id,
      status: "Published",
    });

    const populated = await post.populate("author", "name email");

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/posts/:id (Update own blog post)
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    // Strict ownership verification
    if (post.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to edit this blog post");
    }

    const { title, excerpt, content, category, featuredImage } = req.body;

    if (title !== undefined && !title.trim()) {
      res.status(400);
      throw new Error("Blog title cannot be empty");
    }
    if (content !== undefined && !content.trim()) {
      res.status(400);
      throw new Error("Blog content cannot be empty");
    }

    post.title = title !== undefined ? title.trim() : post.title;
    post.excerpt = excerpt !== undefined ? excerpt.trim() : post.excerpt;
    post.content = content !== undefined ? content.trim() : post.content;
    post.category = category || post.category;
    post.featuredImage =
      featuredImage !== undefined ? featuredImage.trim() : post.featuredImage;

    const updated = await post.save();
    const populated = await updated.populate("author", "name email");

    res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/posts/:id (Delete own post & cascade delete comments)
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      res.status(404);
      throw new Error("Blog post not found");
    }

    // Strict ownership verification
    if (post.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete this blog post");
    }

    // Cascade delete associated comments so no orphaned comments remain
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: "Blog post and associated comments deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};