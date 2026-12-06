

const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: process.env.TIDB_ENABLE_SSL === "true" ? {
        minVersion: "TLSv1.2",
        ca: fs.readFileSync(
            path.join(__dirname, "../certs/isrgrootx1.pem")
        ),
        rejectUnauthorized: true
    } : null,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;
