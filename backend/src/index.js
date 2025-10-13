require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const app = express();

const PORT = process.env.API_PORT || 3000;

app.use(cors({
    credentials: true,
    origin: "http://localhost:3001"
}));

app.use(express.json());
app.use(cookieParser());

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

const userRoutes = require("./routes/userRoutes");
const gameRoutes = require("./routes/gameRoutes");

app.use("/api", userRoutes);
app.use("/api", gameRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});