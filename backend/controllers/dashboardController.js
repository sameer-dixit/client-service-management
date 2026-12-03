
const db = require("../config/db");

exports.getDashboardStats = async (req, res, next) => {
    try {
        const sql = `
            SELECT
                COUNT(*) AS totalRequests,

                SUM(CASE
                    WHEN status = 'Pending' THEN 1
                    ELSE 0
                END) AS pendingRequests,

                SUM(CASE
                    WHEN status = 'In Progress' THEN 1
                    ELSE 0
                END) AS inProgressRequests,

                SUM(CASE
                    WHEN status = 'Completed' THEN 1
                    ELSE 0
                END) AS completedRequests

            FROM service_requests
        `;

        const [results] = await db.promise().execute(sql);

        res.status(200).json(results[0]);

    } catch (error) {
        next(error);
    }
};
