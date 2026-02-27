const bcrypt = require("bcrypt");
const db = require("../model");
const jwt = require("jsonwebtoken");
const multer = require("multer");

const upload = require("../middleware/multer");

const User = db.users;

const uploadFile = function (req, res, next) {
  upload.fields([
    {
      name: "profilePic",
      maxCount: 1,
    },
  ])(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(200).json({
          status: false,
          message: "File too large. Max file size is 3MB",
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

const signup = async (req, res) => {
  try {
    const {
      userName,
      email,
      password,
      authorName,
      aboutAuthor,
      instagram,
      linkedIn,
      twitter,
      designation,
    } = req.body;
    const profilePic = req.files["profilePic"][0];
    const data = {
      userName,
      email,
      authorName,
      aboutAuthor,
      instagram,
      linkedIn,
      twitter,
      profilePic: profilePic.filename,
      designation: designation === "" ? "Author" : designation,
      password: await bcrypt.hash(password, 10),
    };

    const user = await User.create(data);

    await user.save();

    if (user) {
      let token = jwt.sign({ id: user.id }, process.env.SECRETKEY, {
        expiresIn: 1 * 24 * 60 * 60 * 1000,
      });

      res.cookie("jwt", token, { maxAge: 1 * 24 * 60 * 60, httpOnly: true });

      return res.status(200).json({
        status: true,
        message: "User added successfully!",
        data: user,
      });
    }
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Details are not correct!",
      error: err.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email: email } });

    if (!user)
      return res
        .status(401)
        .json({ status: false, message: "Authentication failed!" });

    const checkPassword = await bcrypt.compare(password, user.password);

    if (!checkPassword)
      return res
        .status(401)
        .json({ status: false, message: "Authentication failed!" });

    let token = jwt.sign({ id: user.id }, process.env.SECRETKEY, {
      expiresIn: 1 * 24 * 60 * 60 * 1000,
    });

    res.cookie("jwt", token, { maxAge: 1 * 24 * 60 * 60, httpOnly: true });

    return res
      .status(200)
      .json({ status: true, message: "Login successfully!", data: user });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Error login detail, check again!",
      error: err.message,
    });
  }
};

module.exports = {
  uploadFile,
  signup,
  login,
};
