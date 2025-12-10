const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { generateToken } = require("../helpers/jwt");

const User = require("../models/user.model");

// Route /auth

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = await generateToken({ _id: user._id, role: user.role });

        user.tokens.push(token);
        await user.save();

        const safeUser = {
            token,
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        return res.status(200).json({ ...safeUser });
    } catch (err) {
        console.error("Login error", err);
        return res.status(500).json({ message: err.message || "Internal server error" });
    }
});

module.exports = router;
