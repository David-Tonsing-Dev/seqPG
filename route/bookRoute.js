const express = require("express");
const router = express.Router();

const {
  addBook,
  getMyBook,
  getBook,
  deleteBook,
  updateBook,
  uploadFile,
} = require("../controller/bookController");
const { authentication } = require("../middleware/userAuth");

router.get("/", authentication, getBook);
router.get("/my-books", authentication, getMyBook);
router.post("/add", authentication, uploadFile, addBook);
router.delete("/:id", authentication, deleteBook);
router.put("/:id", authentication, updateBook);

module.exports = router;
