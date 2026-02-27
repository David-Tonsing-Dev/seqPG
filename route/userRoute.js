const express = require("express");
const router = express.Router();

const { signup, login, uploadFile } = require("../controller/userController");
const { saveUser } = require("../middleware/userAuth");

router.post("/signup", uploadFile, saveUser, signup);
router.post("/login", login);

module.exports = router;
