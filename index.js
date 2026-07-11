import 'dotenv/config';
import express from "express";
import connectDB from "./db.js";
import gradeRoutes from "./routes/grades.js";

const app = express();
const port = 3000;

app.use(express.json());
app.use("/grades", gradeRoutes);

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
    connectDB();
});