import fs from 'fs';
import path from 'path';
import { Sequelize, DataTypes, Model, ModelStatic } from 'sequelize';
import process from 'process';
import config from '../../configs/postgres';
import { fileURLToPath } from "url";

const basename = 'index.ts' //path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const dbConfig = (config as Record<string, any>)[env];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
interface Db {
  [key: string]: ModelStatic<Model> | Sequelize | typeof Sequelize;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
}

const db = {} as Db;

let sequelize: Sequelize;
if (dbConfig.use_env_variable) {
  sequelize = new Sequelize(process.env[dbConfig.use_env_variable] as string, dbConfig);
} else {
  sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, dbConfig);
}

await (async () => {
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
})();
Object.keys(db).forEach((modelName: string) => {
  const model = db[modelName] as ModelStatic<Model> & { associate?: (models: Db) => void };
  if (model.associate) {
    model.associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;