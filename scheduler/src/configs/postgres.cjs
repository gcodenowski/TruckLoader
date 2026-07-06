/*
    * This file is required to fix the ESM/CJS require() problems.
    * For .sequelizerc to be able to read postgres.ts we need this bridge file, 
    * otherwise node will fail to read the file.
    *
    * This file is what sequelize-cli uses for migrations
    * postgres.ts is used on runtime
    *
    * WARNING: They have to reflect each other's functionality in order to work correctly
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
        define: {
            underscored: true,
            freezeTableName: true,
            paranoid: true,
            syncOnAssociation: true,
            charset: "utf8",
            collate: "utf8_general_ci",
            timestamps: true,
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
        },
        pool: {
            max: parseInt(process.env.DB_POOL_MAX || "10", 10),
            min: parseInt(process.env.DB_POOL_MIN || "0", 10),
            acquire: parseInt(process.env.DB_POOL_ACQUIRE_MS || "30000", 10),
            idle: parseInt(process.env.DB_POOL_IDLE_MS || "10000", 10),
            evict: parseInt(process.env.DB_POOL_EVICT_MS || "1000", 10),
        },
        dialectOptions: {
            application_name: process.env.APP_NAME,
            keepAlive: true,
            statement_timeout: parseInt(
                process.env.PG_STATEMENT_TIMEOUT_MS || "30000", 10,
            ),
            idle_in_transaction_session_timeout: parseInt(
                process.env.PG_IDLE_TX_TIMEOUT_MS || "60000", 10,
            ),
        },
    },
    test: {
        url: process.env.TEST_DATABASE_URL,
        dialect: "postgres",
    },
    production: {
        url: process.env.DATABASE_URL,
        dialect: "postgres",
        pool: {
            max: parseInt(process.env.DB_POOL_MAX || "10", 10),
            min: parseInt(process.env.DB_POOL_MIN || "0", 10),
            acquire: parseInt(process.env.DB_POOL_ACQUIRE_MS || "30000", 10),
            idle: parseInt(process.env.DB_POOL_IDLE_MS || "10000", 10),
            evict: parseInt(process.env.DB_POOL_EVICT_MS || "1000", 10),
        },
        dialectOptions: {
            application_name: process.env.APP_NAME,
            keepAlive: true,
            statement_timeout: parseInt(
                process.env.PG_STATEMENT_TIMEOUT_MS || "30000", 10,
            ),
            idle_in_transaction_session_timeout: parseInt(
                process.env.PG_IDLE_TX_TIMEOUT_MS || "60000", 10,
            ),
        },
    },
}
