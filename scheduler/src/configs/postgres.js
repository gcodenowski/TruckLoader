/*
    * This file is required to fix the ESM/CJS require() problems.
    * For .sequelizerc to be able to read postgres.ts we need this bridge file, 
    * otherwise node will fail to read the file.
*/

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const dbUrl = new URL(process.env.DEV_DATABASE_URL || "");

module.exports = {
    development: {
        username: dbUrl.username,
        password: dbUrl.password,
        database: dbUrl.pathname.replace("/", ""),
        host: dbUrl.hostname,
        port: Number(dbUrl.port),
        dialect: "postgres",
        migrationStorageTableName: "sequelize_meta",
    },
    test: {
        url: process.env.TEST_DATABASE_URL,
        dialect: "postgres",
    },
    production: {
        url: process.env.DATABASE_URL,
        dialect: "postgres",
    },
}




