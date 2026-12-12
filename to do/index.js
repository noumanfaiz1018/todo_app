
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const Task = require("./models/Task");

const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

// Display tasks
app.get("/", async (req, res) => {
    const todos = await Task.find();
    res.render("index", { todos });
});

// Add task
app.post("/add", async (req, res) => {
    await Task.create({
        title: req.body.title,
        description: req.body.description,
        date: req.body.date
    });

    res.redirect("/");
});

// Update task
app.post("/update/:id", async (req, res) => {
    await Task.findByIdAndUpdate(req.params.id, {
        title: req.body.title,
        description: req.body.description,
        date: req.body.date
    });

    res.sendStatus(200);
});

// Remove task
app.post("/remove/:id", async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);

    res.sendStatus(200);
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
