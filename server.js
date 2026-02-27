require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");

const db = require("./model");
const userRoutes = require("./route/userRoute");
const bookRoutes = require("./route/bookRoute");

const PORT = process.env.PORT || 8000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/static", express.static(path.join(__dirname, "uploads")));

db.sequelize.sync({ force: true }).then(() => {
  console.log("db has been re-sync");
});

app.use("/api/users", userRoutes);
app.use("/api/books", bookRoutes);

app.listen(PORT, () => console.log(`Listening to PORT: ${PORT}`));
