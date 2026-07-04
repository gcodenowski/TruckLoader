import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const dbUrl = new URL(process.env.DEV_DATABASE_URL || "");

interface PoolConfig {
    max: number;
    min: number;
    acquire: number;
    idle: number;
    evict: number;
}

interface DialectOptions {
    application_name?: string | undefined;
    keepAlive: boolean;
    statement_timeout: number;
    idle_in_transaction_session_timeout: number;
}

interface EnvConfig {
    username?: string;
    password?: string;
    database?: string;
    host?: string;
    port?: number;
    url?: string | undefined;
    dialect: "postgres";
    migrationStorageTableName?: string;
    define?: Record<string, unknown>;
    pool?: PoolConfig;
    dialectOptions?: DialectOptions;
    use_env_variable?: string;
}

interface Config {
    development: EnvConfig;
    test: EnvConfig;
    production: EnvConfig;
}

const config: Config = {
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
};

export default config;
