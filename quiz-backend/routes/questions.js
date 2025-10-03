const express = require("express");
const router = express.Router();
const Question = require("../models/Question");

// GET all questions
router.get("/", async (req, res) => {
  try {
    const questions = await Question.find();
    res.send(questions);
  } catch (err) {
    res.status(500).send(err);
  }
});

// POST a new question (for populating the database)
router.post("/", async (req, res) => {
  try {
    const question = new Question(req.body);
    await question.save();
    res.status(201).send(question);
  } catch (err) {
    res.status(400).send(err);
  }
});

module.exports = router;
