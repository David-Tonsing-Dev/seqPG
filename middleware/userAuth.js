const jwt = require("jsonwebtoken");
const db = require("../model");
const User = db.users;

const saveUser = async (req, res, next) => {
  try {
    const userName = await User.findOne({
      where: { userName: req.body.userName },
    });

    if (userName)
      return res
        .status(409)
        .json({ status: false, message: "User already exist!" });

    const emailCheck = await User.findOne({ where: { email: req.body.email } });
    if (emailCheck)
      return res
        .status(409)
        .json({ status: false, message: "Email already exist!" });

    next();
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrongbb!",
      error: err.message,
    });
  }
};

const authentication = async (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token)
      return res
        .status(409)
        .json({ status: false, message: "No authorization token found!" });

    token = token.split(" ")[1];

    const user = jwt.verify(token, process.env.SECRETKEY);

    if (!user)
      return res
        .status(409)
        .json({ status: false, message: "Bad authorization token!" });

    req.userId = user.id;

    next();
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: "Something went wrong!",
      error: err.message,
    });
  }
};

module.exports = { saveUser, authentication };
