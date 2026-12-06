const express = require("express");
const {
  updateComment,
  deleteComment,
} = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/:id").put(updateComment).delete(deleteComment);

module.exports = router;