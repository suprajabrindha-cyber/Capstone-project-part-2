
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json());

const corsOption = {
    origin: [
        "http://localhost:3001",
        "http://10.10.8.111:3001"
    ],
    credentials: true
};

app.use(cors(corsOption));



const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);




const medicineSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: true
    },
    dosage: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    notes: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Pending", "Taken"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

const Medicine = mongoose.model("Medicine", medicineSchema);




app.get("/", (req, res) => {
    res.status(200).send(
        "Medicine Reminder Application is running successfully!"
    );
});




app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                error: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email: email.toLowerCase(),
            password: hashedPassword
        });

        const result = await user.save();

        res.status(201).json({
            message: "Registration successful",
            data: {
                id: result._id,
                name: result.name,
                email: result.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});




app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Please enter email and password"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});




const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Access token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.userId = decoded.userId;
        next();

    } catch (error) {
        return res.status(403).json({
            error: "Invalid or expired token"
        });
    }
};


app.post("/medicines", verifyToken, async (req, res) => {
    try {
        const {
            medicineName,
            dosage,
            date,
            time,
            notes
        } = req.body;

        if (!medicineName || !dosage || !date || !time) {
            return res.status(400).json({
                error: "Please fill all required fields"
            });
        }

        const medicine = new Medicine({
            medicineName,
            dosage,
            date,
            time,
            notes,
            user: req.userId
        });

        const result = await medicine.save();

        res.status(201).json({
            message: "Medicine added successfully",
            data: result
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});




app.get("/medicines", verifyToken, async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.userId
        }).sort({
            date: 1,
            time: 1
        });

        res.status(200).json(medicines);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});




app.put("/medicines/:id", verifyToken, async (req, res) => {
    try {
        const {
            medicineName,
            dosage,
            date,
            time,
            notes
        } = req.body;

        const updatedMedicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                medicineName,
                dosage,
                date,
                time,
                notes
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedMedicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine updated successfully",
            data: updatedMedicine
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});




app.delete("/medicines/:id", verifyToken, async (req, res) => {
    try {
        const deletedMedicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!deletedMedicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});




app.patch("/medicines/:id/taken", verifyToken, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                status: "Taken"
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!medicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine marked as Taken",
            data: medicine
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });
