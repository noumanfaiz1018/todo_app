
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const Task = require("./models/Task");

const app = express();

// View engine configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, "public")));

// MongoDB connection
let dbConnectionPromise;

async function connectDB() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!dbConnectionPromise) {
        dbConnectionPromise = mongoose.connect(process.env.MONGO_URI)
            .catch(error => {
                dbConnectionPromise = null;
                throw error;
            });
    }

    await dbConnectionPromise;
}

// Home page
app.get("/", async (req, res) => {
    try {
        await connectDB();

        const todos = await Task.find();

        res.render("index", { todos });
    } catch (error) {
        console.error("Home page error:", error);
        res.status(500).send("Error loading tasks");
    }
});

// Add task
app.post("/add", async (req, res) => {
    try {
        await connectDB();

        await Task.create({
            title: req.body.title,
            description: req.body.description,
            date: req.body.date
        });

        res.redirect("/");
    } catch (error) {
        console.error("Add task error:", error);
        res.status(500).send("Error adding task");
    }
});

// Update task
app.post("/update/:id", async (req, res) => {
    try {
        await connectDB();

        await Task.findByIdAndUpdate(req.params.id, {
            title: req.body.title,
            description: req.body.description,
            date: req.body.date
        });

        res.sendStatus(200);
    } catch (error) {
        console.error("Update task error:", error);
        res.sendStatus(500);
    }
});

// Remove task
app.post("/remove/:id", async (req, res) => {
    try {
        await connectDB();

        await Task.findByIdAndDelete(req.params.id);

        res.sendStatus(200);
    } catch (error) {
        console.error("Remove task error:", error);
        res.sendStatus(500);
    }
});

// Export app for Vercel
module.exports = app;

// Run locally
if (require.main === module) {
    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
}
