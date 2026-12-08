const express = require("express");
const { execFile } = require("child_process");
const app = express();

app.use(express.json());  // Accepts the JSON request

app.listen(3000, () => {    // Listens on port 3000
    console.log("Server is running");
});

app.get("/test", (req, res) => {    // Has a get endpoint on /test
    res.json({ message: "Hello World" });   // Displays Hello World on the server
});

app.post("/api/eligibility", (req, res) => {
    const data = req.body;
    res.json(data);
});