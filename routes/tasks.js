const router = require("express").Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");
const mongoose = require("mongoose");

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, dueDate, priority, assignedTo, projectId } = req.body;

    if (!title || !assignedTo || !projectId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({ message: "Invalid assignedTo ID" });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid projectId" });
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,
      assignedTo,
      projectId,
      createdBy: req.user.id
    });

    res.json(task);

  } catch (err) {
    console.log("TASK ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role !== "admin") {
      filter.assignedTo = req.user.id; 
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "email name")
      .populate("projectId", "name");

    console.log("USER:", req.user.id);
    console.log("TASK COUNT:", tasks.length);

    res.json(tasks);

  } catch (err) {
    console.log("GET TASK ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    res.json(task);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin" });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;