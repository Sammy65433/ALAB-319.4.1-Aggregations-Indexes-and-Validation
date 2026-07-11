import Grade from "../models/grades.js";

export const stats = async (req, res) => {
    try {
        const result = await Grade.aggregate([{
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
                            }, "$scores.score", "$$REMOVE"]
                        }
                    },
                    exam: {
                        $push: {
                            $cond: [{
                                $eq: ["$scores.type", "exam"]
                            }, "$scores.score", "$$REMOVE"]
                        }
                    },
                    homework: {
                        $push: {
                            $cond: [{
                                $eq: ["$scores.type", "homework"]
                            }, "$scores.score", "$$REMOVE"]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    learner_id: "$_id.learner_id",
                    class_id: "$_id.class_id",
                    weightedAverage: {
                        $add: [{
                                $multiply: [{
                                    $avg: "$quiz"
                                }, 0.2]
                            },
                            {
                                $multiply: [{
                                    $avg: "$exam"
                                }, 0.5]
                            },
                            {
                                $multiply: [{
                                    $avg: "$homework"
                                }, 0.3]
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
                        }, 100]
                    }
                }
            }
        ]);

        res.status(200).json(result[0] || {
            above70: 0,
            totalLearners: 0,
            percentageAbove70: 0
        });
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
};

export const statsForStudent = async (req, res) => {
    try {
        const classId = Number(req.params.id);

        const result = await Grade.aggregate([{
                $match: {
                    class_id: classId
                }
            },
            {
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
                            }, "$scores.score", "$$REMOVE"]
                        }
                    },
                    exam: {
                        $push: {
                            $cond: [{
                                $eq: ["$scores.type", "exam"]
                            }, "$scores.score", "$$REMOVE"]
                        }
                    },
                    homework: {
                        $push: {
                            $cond: [{
                                $eq: ["$scores.type", "homework"]
                            }, "$scores.score", "$$REMOVE"]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    learner_id: "$_id.learner_id",
                    class_id: "$_id.class_id",
                    weightedAverage: {
                        $add: [{
                                $multiply: [{
                                    $avg: "$quiz"
                                }, 0.2]
                            },
                            {
                                $multiply: [{
                                    $avg: "$exam"
                                }, 0.5]
                            },
                            {
                                $multiply: [{
                                    $avg: "$homework"
                                }, 0.3]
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
                        }, 100]
                    }
                }
            }
        ]);

        res.status(200).json(result[0] || {
            above70: 0,
            totalLearners: 0,
            percentageAbove70: 0
        });
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
};