const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");

const app = express();
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname + '/public'));

// Connect MongoDB
mongoose.connect("mongodb://localhost:27017/yourDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));


// Schema
const userSchema = new mongoose.Schema({
  email: String,
  password: String
});

const User = mongoose.model("User", userSchema);

// Routes
app.get("/", (req, res) => {
  res.render("home");
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10); // hash password
    const newUser = new User({
      email: req.body.email,
      password: hashedPassword
    });
    await newUser.save();
    res.redirect("/login");
  } catch (err) {
    res.send("❌ Error in registration");
  }
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  try {
    const foundUser = await User.findOne({ email: req.body.email });
    if (foundUser) {
      const result = await bcrypt.compare(req.body.password, foundUser.password);
      if (result) {
        res.redirect("/profile");
      } else {
        res.send("❌ Wrong Password");
      }
    } else {
      res.send("❌ User not found");
    }
  } catch (err) {
    res.send("❌ Error in login");
  }
});

app.get("/profile", (req, res) => {
  res.render("profile");
});


app.listen(3000);