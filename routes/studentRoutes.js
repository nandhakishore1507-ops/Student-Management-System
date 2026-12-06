
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 1. Register a student
router.post("/register", (req, res) => {
    const { name, email, department, age } = req.body;

    const sql = `
        INSERT INTO students (name, email, department, age)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, department, age], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Student registered successfully!",
            studentId: result.insertId
        });
    });
});

// 2. Get all students
router.get("/", (req, res) => {
    db.query("SELECT * FROM students", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// 3. Get student by ID
router.get("/:id", (req, res) => {
    const sql = "SELECT * FROM students WHERE id = ?";

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(results[0]);
    });
});

// 4. Update student
router.put("/:id", (req, res) => {
    const { name, email, department, age } = req.body;

    const sql = `
        UPDATE students
        SET name = ?, email = ?, department = ?, age = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, email, department, age, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            res.json({ message: "Student updated successfully!" });
        }
    );
});

// 5. Delete student
router.delete("/:id", (req, res) => {
    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({ message: "Student deleted successfully!" });
    });
});

module.exports = router;
