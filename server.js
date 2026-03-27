const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ Middlewares
app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ MongoDB Connection
mongoose.connect("mongodb+srv://projectdb:projectdb123@cluster0.ttl9dcz.mongodb.net/artemisDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("Mongo Error:", err));

// ================= MODELS =================

// User Model
const User = mongoose.model("User", {
  name: String,
  age: Number,
  passcode: String
});

// Doctor Model
const Doctor = mongoose.model("Doctor", {
  docId: String,
  password: String
});

// ================= ROUTES =================

// ✅ Root route (to avoid "Cannot GET /")
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

// ✅ USER LOGIN / REGISTER
app.post("/login", async (req, res) => {
  try {
    const { name, age, passcode } = req.body;

    if (!name || !age || !passcode) {
      return res.json({ error: "Missing fields" });
    }

    let user = await User.findOne({ name });

    if (!user) {
      user = new User({ name, age, passcode });
      await user.save();
    }

    res.json(user);

  } catch (err) {
    console.log(err);
    res.json({ error: "Server error" });
  }
});

// ✅ DOCTOR LOGIN
app.post("/doctor-login", async (req, res) => {
  try {
    const { docId, docPwd } = req.body;

    const doctor = await Doctor.findOne({ docId });

    if (!doctor || doctor.password !== docPwd) {
      return res.json({ error: "Invalid credentials" });
    }

    res.json({ success: true, docId });

  } catch (err) {
    console.log(err);
    res.json({ error: "Server error" });
  }
});

// ✅ SETUP DOCTOR (RUN ONCE)
app.get("/setup-doctor", async (req, res) => {
  try {
    const exists = await Doctor.findOne({ docId: "gynac" });

    if (!exists) {
      await Doctor.create({
        docId: "gynac",
        password: "artemis123"
      });
      return res.send("Doctor created");
    }

    res.send("Doctor already exists");

  } catch (err) {
    console.log(err);
    res.send("Error setting up doctor");
  }
});

// ================= SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running 🚀");
});