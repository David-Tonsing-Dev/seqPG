const multer = require("multer");
const upload = require("../middleware/multer");
const db = require("../model");

const Book = db.books;
const User = db.users;

Book.belongsTo(User);

const uploadFile = function (req, res, next) {
  upload.fields([
    {
      name: "thumbnail",
      maxCount: 1,
    },
    {
      name: "pdfFile",
      maxCount: 1,
    },
  ])(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(200).json({
          status: false,
          message: "File too large. Max file size is 100MB",
        });
      }

      if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(200).json({
          status: false,
          message: "File type not supported!",
        });
      }
      return res
        .status(500)
        .json({ status: false, message: "Internal Server Error" });
    } else if (err) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: err.message,
      });
    }
    next();
  });
};

const addBook = async (req, res) => {
  try {
    const { title, genres, published } = req.body;
    const pdfFile = req.files["pdfFile"][0];
    const thumbnail = req.files["thumbnail"][0];

    if (!title)
      return res
        .status(200)
        .json({ status: false, message: "Field cannot be empty!" });

    const newBook = await Book.create({
      title,
      genres,
      published,
      userId: req.userId,
      pdfFile: pdfFile.filename,
      thumbnail: thumbnail.filename,
    });

    if (!newBook)
      return res.status(409).json({
        status: false,
        message: "Something went wrong in adding book to database!",
      });

    return res.status(200).json({
      status: true,
      message: "Book added successfully!",
      data: newBook,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong in adding a book!",
      error: err.message,
    });
  }
};

const getMyBook = async (req, res) => {
  try {
    const myBook = await Book.findAll({
      where: {
        userId: req.userId,
      },
    });

    return res.status(200).json({
      status: true,
      message: "Books fetched successfully!",
      data: myBook,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong in fetching books!",
      error: err.message,
    });
  }
};

const getBook = async (req, res) => {
  const { filter, page, size } = req.query;
  try {
    const allBook = await Book.findAll({
      include: [
        {
          model: User,
          required: true,
          attributes: ["id", "authorName"],
        },
      ],
      limit: size,
      offset: size * (page - 1),
    });

    if (!filter)
      return res.status(200).json({
        status: true,
        message: "Books fetched successfully!",
        data: allBook,
      });

    const filterBook = allBook.filter(
      (item) =>
        item.title.toLowerCase().includes(filter.toLowerCase()) ||
        item.user.authorName.toLowerCase().includes(filter.toLowerCase())
    );

    return res.status(200).json({
      status: true,
      message: "Books fetched successfully!",
      data: filterBook,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong fetching the books!",
      error: err.message,
    });
  }
};

const deleteBook = async (req, res) => {
  const { id } = req.params;

  try {
    const deletedBook = await Book.destroy({
      where: {
        id: id,
        userId: req.userId,
      },
    });

    if (!deletedBook)
      return res.status(409).json({
        status: false,
        message: "Only the book owner can delete the book!",
      });

    return res.status(200).json({
      status: true,
      message: "Book deleted successfully!",
      data: deletedBook,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong in deleting book!",
      error: err.message,
    });
  }
};

const updateBook = async (req, res) => {
  const { id } = req.params;
  const { title, genres, published } = req.body;

  try {
    const getBook = await Book.update(
      { title, genres, published },
      { where: { id, userId: req.userId } }
    );

    if (getBook[0] === 0)
      return res.status(409).json({
        status: 409,
        message: "Only the book owner can update the book!",
      });

    return res.status(200).json({
      status: true,
      message: "Book updated successfully!",
      data: getBook,
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong in updating book!",
      error: err.message,
    });
  }
};

module.exports = {
  uploadFile,
  addBook,
  getMyBook,
  getBook,
  deleteBook,
  updateBook,
};
