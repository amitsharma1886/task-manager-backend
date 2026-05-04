const router = require("express").Router();
const User = require("../models/User");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    console.log("USERS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;