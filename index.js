import 'dotenv/config';
import express from 'express';
import connectDB from './db.js';
import Grade from './models/grades.js';

const app = express();
const port = 3000;

app.get('/', async (req, res) => {
    const result = await Grade.aggregate([{
            $project: {
                class_id: 1,
                average: {
                    // create a new field called avg
                    // avg the value in scores.score for each single document 
                    $avg: "$scores.score"
                }
            }
        },
        {
            // only return 3 documents 
            $limit: 3
        }
    ]);

    // Send the aggregation result back to the browser 
    res.send(result);
});

// lab route for overall learner stats 
app.get("/grades/stats", async (req, res) => {
    try {
        // Aggreagtion pipeline on grades collection 
        const result = await Grade.aggregate([{
            // unwind breaks apart the scores array 
                $unwind: "$scores"
            },
            {
                $group: {
                    _id: {
                        learner_id: "$learner_id",
                        class_id: "$class_id"
                    },
                    quiz: {
                        $push: {
                            $cond: [{
                                    $eq: ["$scores.type", "quiz"]
                                },
                                "$scores.score",
                                "$$REMOVE"
                            ]
                        }
                    },
                    exam: {
                        $push: {
                            $cond: [{
                                    $eq: ["$scores.type", "exam"]
                                },
                                "$scores.score",
                                "$$REMOVE"
                            ]
                        }
                    },
                    homework: {
                        $push: {
                            $cond: [{
                                    $eq: ["$scores.type", "homework"]
                                },
                                "$scores.score",
                                "$$REMOVE"
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    learner_id: "$_id.learner_id",
                    class_id: "$_id.class_id",
                    quizAvg: {
                        $avg: "$quiz"
                    },
                    examAvg: {
                        $avg: "$exam"
                    },
                    homeworkAvg: {
                        $avg: "$homework"
                    }
                }
            },
            {
                $project: {
                    learner_id: 1,
                    class_id: 1,
                    weightedAverage: {
                        $add: [{
                                $multiply: ["$quizAvg", 0.2]
                            },
                            {
                                $multiply: ["$examAvg", 0.5]
                            },
                            {
                                $multiply: ["$homeworkAvg", 0.3]
                            }
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: "$learner_id",
                    average: {
                        $avg: "$weightedAverage"
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    above70: {
                        $sum: {
                            $cond: [{
                                $gt: ["$average", 70]
                            }, 1, 0]
                        }
                    },
                    totalLearners: {
                        $sum: 1
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    above70: 1,
                    totalLearners: 1,
                    percentageAbove70: {
                        $multiply: [{
                                $divide: ["$above70", "$totalLearners"]
                            },
                            100
                        ]
                    }
                }
            }
        ]);

        res.json(result[0] || {
            above70: 0,
            totalLearners: 0,
            percentageAbove70: 0
        });
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

app.listen(port, () => {
    console.log('Listening on port: ' + port);
    connectDB();
});