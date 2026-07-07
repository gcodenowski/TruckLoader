import fs from 'fs';
import path from 'path';
import { Sequelize, DataTypes, Model, type ModelStatic } from 'sequelize';
import process from 'process';
import dbConfig from '../../configs/postgres.js';
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const basename = path.basename(__filename);

const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    dbConfig,
);

const db: Record<string, ModelStatic<Model> | Sequelize | typeof Sequelize> = {};

const files = fs
    .readdirSync(__dirname)
    .filter((file: string) => {
        return (
            file.indexOf('.') !== 0 &&
            file !== basename &&
            (file.slice(-3) === '.ts' || file.slice(-3) === '.js') &&
            file.indexOf('.test.ts') === -1 &&
            file.indexOf('.d.ts') === -1
        );
    });

for (const file of files) {
    const modelModule = await import(path.join(__dirname, file));
    const modelDefiner = modelModule.default || modelModule;
    const model = modelDefiner(sequelize, DataTypes) as ModelStatic<Model>;
    db[model.name] = model;
}

Object.keys(db).forEach((modelName: string) => {
    const model = db[modelName] as ModelStatic<Model> & { associate?: (models: typeof db) => void };
    if (model.associate) {
        model.associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
