import express from "express";
import {
    stats,
    statsForStudent
} from "../controllers/grades.js";

const router = express.Router();

router.get("/stats", stats);
router.get("/stats/:id", statsForStudent);

export default router;