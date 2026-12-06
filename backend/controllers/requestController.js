
const db = require("../config/db");

const serviceTypes = [
    "Bookkeeping",
    "Payroll",
    "Tax Filing",
    "CFO Advisory",
    "Business Incorporation"
];

const priorities = ["Low", "Medium", "High"];

const statuses = ["Pending", "In Progress", "Completed"];

// Validate request data
const validateRequest = (data) => {
    const {
        client_name,
        email,
        company_name,
        service_type,
        description,
        priority,
        status,
        due_date
    } = data;

    if (
        !client_name?.trim() ||
        !email?.trim() ||
        !company_name?.trim() ||
        !service_type ||
        !description?.trim() ||
        !priority ||
        !status ||
        !due_date
    ) {
        return "All fields are required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return "Invalid email address";
    }

    if (!serviceTypes.includes(service_type)) {
        return "Invalid service type";
    }

    if (!priorities.includes(priority)) {
        return "Invalid priority";
    }

    if (!statuses.includes(status)) {
        return "Invalid status";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(due_date) ||
        Number.isNaN(Date.parse(`${due_date}T00:00:00Z`)) ||
        new Date(`${due_date}T00:00:00Z`).toISOString().slice(0, 10) !== due_date
    ) {
        return "Invalid due date. Use YYYY-MM-DD";
    }

    return null;
};

// CREATE request
exports.createRequest = async (req, res, next) => {
    try {
        const error = validateRequest(req.body);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const {
            client_name,
            email,
            company_name,
            service_type,
            description,
            priority,
            status,
            due_date
        } = req.body;

        const sql = `
            INSERT INTO service_requests
            (client_name, email, company_name, service_type,
             description, priority, status, due_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.promise().execute(sql, [
            client_name.trim(),
            email.trim(),
            company_name.trim(),
            service_type,
            description.trim(),
            priority,
            status,
            due_date
        ]);

        res.status(201).json({
            message: "Service request created successfully",
            id: result.insertId
        });

    } catch (error) {
        next(error);
    }
};

// GET all requests

// GET all requests with server-side pagination, filtering and sorting

exports.getAllRequests = async (req, res, next) => {
    try {
        const {
            search,
            status,
            service_type,
            page = 1,
            limit = 5,
            sortBy = "created_at",
            sortOrder = "desc",
        } = req.query;

        // Validate pagination
        const currentPage = Math.max(1, parseInt(page, 10) || 1);

        const pageSize = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 5)
        );

        const offset = (currentPage - 1) * pageSize;

        // Whitelist sortable columns
        const allowedSortColumns = ["created_at", "due_date"];

        const sortColumn = allowedSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";

        const order = String(sortOrder).toLowerCase() === "asc"
            ? "ASC"
            : "DESC";

        // Build filters
        let whereClause = " WHERE 1=1";
        const values = [];

        if (search) {
            whereClause +=
                " AND (client_name LIKE ? OR company_name LIKE ?)";
            values.push(`%${search}%`, `%${search}%`);
        }

        if (status) {
            whereClause += " AND status = ?";
            values.push(status);
        }

        if (service_type) {
            whereClause += " AND service_type = ?";
            values.push(service_type);
        }

        // Get total matching records
        const countSql = `
            SELECT COUNT(*) AS total
            FROM service_requests
            ${whereClause}
        `;

        const [countResult] = await db.promise().execute(
            countSql,
            values
        );

        const totalRecords = Number(countResult[0].total);
        const totalPages = Math.ceil(totalRecords / pageSize);

        // Fetch requested page
        const safePageSize = Math.max(1, Math.trunc(pageSize));
        const safeOffset = Math.max(0, Math.trunc(offset));

        const dataSql = `
            SELECT *
            FROM service_requests
            ${whereClause}
            ORDER BY ${sortColumn} ${order}
            LIMIT ${safePageSize} OFFSET ${safeOffset}
        `;

        const [requests] = await db.promise().execute(
            dataSql,
            values
        );

        // Send response
        return res.status(200).json({
            data: requests,
            pagination: {
                currentPage,
                pageSize,
                totalRecords,
                totalPages,
            },
            sorting: {
                sortBy: sortColumn,
                sortOrder: order.toLowerCase(),
            },
        });

    } catch (error) {
        next(error);
    }
};


// GET request by ID
exports.getRequestById = async (req, res, next) => {
    try {
        const [requests] = await db.promise().execute(
            "SELECT * FROM service_requests WHERE id = ?",
            [req.params.id]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Service request not found"
            });
        }

        res.status(200).json(requests[0]);

    } catch (error) {
        next(error);
    }
};

// UPDATE request
exports.updateRequest = async (req, res, next) => {
    try {
        const error = validateRequest(req.body);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const {
            client_name,
            email,
            company_name,
            service_type,
            description,
            priority,
            status,
            due_date
        } = req.body;

        const sql = `
            UPDATE service_requests
            SET client_name = ?,
                email = ?,
                company_name = ?,
                service_type = ?,
                description = ?,
                priority = ?,
                status = ?,
                due_date = ?
            WHERE id = ?
        `;

        const [result] = await db.promise().execute(sql, [
            client_name.trim(),
            email.trim(),
            company_name.trim(),
            service_type,
            description.trim(),
            priority,
            status,
            due_date,
            req.params.id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Service request not found"
            });
        }

        res.status(200).json({
            message: "Service request updated successfully"
        });

    } catch (error) {
        next(error);
    }
};

// DELETE request
exports.deleteRequest = async (req, res, next) => {
    try {
        const [result] = await db.promise().execute(
            "DELETE FROM service_requests WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Service request not found"
            });
        }

        res.status(200).json({
            message: "Service request deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
