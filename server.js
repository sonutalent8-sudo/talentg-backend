const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const UserModel = require("./models/UserModel");

const app = express();

app.use(express.json());
app.use(cors());

/* =========================
   ENV / CONFIG
========================= */
const JWT_SECRET = "talentg_secret_key_123";

/* =========================
   DATABASE CONNECTION
========================= */
mongoose
  .connect(
    process.env.MONGO_URL || "mongodb+srv://TalentG:talentg123@cluster0.laa8qve.mongodb.net/TalentG?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* =========================
   HOME
========================= */
app.get("/", (req, res) => {
  res.send("Backend Running");
});

/* =========================
   REGISTER API
========================= */
app.post("/register", async (req, res) => {
  try {
    const user = await UserModel.create(req.body);

    res.json({
      success: true,
      message: "User Registered Successfully",
      data: user,
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
});

/* =========================
   LOGIN API + JWT
========================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    if (user.password !== password) {
      return res.json({
        success: false,
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        company: user.company,
      },
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
});

/* =========================
   JWT MIDDLEWARE
========================= */
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.json({
      success: false,
      message: "No token provided",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.json({
      success: false,
      message: "Invalid token",
    });
  }
};

/* =========================
   PROFILE (PROTECTED)
========================= */
app.get("/profile", verifyToken, async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id);

    res.json({
      success: true,
      message: "Profile data",
      data: user,
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
});

/* =========================
   TEST API
========================= */
app.get("/test", async (req, res) => {
  try {
    const user = await UserModel.create({
      firstName: "Sonu",
      lastName: "Singh",
      email: "sonu" + Date.now() + "@gmail.com",
      phone: "9876543210",
      company: "TalentG",
      password: "123456",
    });

    res.json({
      success: true,
      message: "Test User Saved",
      data: user,
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
    });
  }
});

/* =========================
   SERVER START (DEPLOY READY)
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server Started on port " + PORT);
});