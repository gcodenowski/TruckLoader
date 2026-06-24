const database = require('../models/index')
const Users = require('../models/index').User

interface FindOptions {
  [key: string]: any;
}

export const findOne = async (
  filter: Record<string, any>,
  options: FindOptions = {},
): Promise<any> => {
  try {
    return await database.User.findOne({
      where: filter,
      ...options,
      raw: true,
    });
  } catch (error) {
    throw error;
  }
};