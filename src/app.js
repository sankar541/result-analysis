const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/marks",require("./routes/marks"));
app.use("/api/subjects", require("./routes/subject"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/students", require("./routes/student"));
app.use("/api/result", require("./routes/table"));

app.get("/", (req, res) => {
  res.json({ message: "API Running Successfully 🚀" });
})

// Global Error Handler (must be last)
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

module.exports = app;