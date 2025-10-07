require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

const PORT = process.env.API_PORT || 3000;

app.use(cors({
    credentials: true,
    origin: "http://localhost:3000"
}));

app.use(express.json());
app.use(cookieParser());

const userRoutes = require("./routes/userRoutes");
const gameRoutes = require("./routes/gameRoutes");

app.use("/api", userRoutes);
app.use("/api", gameRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});