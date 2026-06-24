import bcrypt from "bcrypt";
const userQueries = require('../database/queries/users')
const jwt = require('jsonwebtoken')

module.exports = class UserHelper {
    async login (username,password) {
        try{
            const user = await userQueries.findOne({
            username
        }) // find the user row from the db using username
        if (!user) { // if the user is not present throw error
            throw new Error("Invalid username or password"); 
        }
        // compare the hashed passwords
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );
        // if the passowords doesn't match throw error 
        if (!isPasswordValid) {
            throw new Error("Invalid username or password");
        }
        // if the password matches create token data 
        const tokenData = {
            id: user.id,
            username: user.username,
        }
        // fetch the secret from the env 
        const secretKey = process.env.JWT_SECRET
        // generate and return token 
        const token = await jwt.sign(tokenData, secretKey, {
          expiresIn: process.env.JWT_TOKEN_EXPIRY,
        } );
        return {
            token,
            id: user.id,
            username: user.username,
        }

        } catch (error) {
            throw error

        }

    }
}