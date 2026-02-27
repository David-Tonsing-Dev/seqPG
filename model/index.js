const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize("postgres://postgres:root@localhost:5432/api", {
  dialect: "postgres",
});

sequelize
  .authenticate()
  .then(() => console.log("Database connected to api database"))
  .catch((err) =>
    console.log(`Error in connecting with database. ERROR:: ${err}`)
  );

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.users = require("./userModel")(sequelize, DataTypes);
db.books = require("./bookModel")(sequelize, DataTypes);

module.exports = db;
