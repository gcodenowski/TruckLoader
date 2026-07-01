import db from '../models/index';
import type { WhereOptions, FindOptions as SequelizeFindOptions } from 'sequelize';
import type { User } from '../models/user';

interface FindOneOptions extends Omit<SequelizeFindOptions, 'where' | 'raw'> {
  [key: string]: any;
}

const findOne = async (
  filter: WhereOptions,
  options: FindOneOptions = {},
): Promise<User | null> => {
  try {
    return await (db.User as any).findOne({
      where: filter,
      ...options,
      raw: true,
    });
  } catch (error) {
    throw error;
  }
};
const test = async (): Promise<User | null> => {
  try {
    console.log("HELLO WORLD")
  } catch (error) {
    throw error;
  }
};
export default findOne;