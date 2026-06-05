import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import {JWT_SECRET, JWT_EXPIRES_IN} from '../config/env.js';

export const signUp = async(req, res, next) => {
    try {
        const {name, email, password} = req.body; // an object containing data from the client (POST request)

        if (!name || !email || !password) {
            const error = new Error('Name, email, and password are required');
            error.statusCode = 400;
            throw error;
        }

        // Check if a user already exists
        const existingUser = User.findByEmail(email);
        if (existingUser) {
            const error = new Error('User already exists');
            error.statusCode = 409;
            throw error; 
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = User.create({ name, email, password: hashedPassword });

        const token = jwt.sign({userId: newUser.id}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN});

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                token,
                user: newUser,
            }
        })
    } catch(error) {
        next(error);
    }
}

export const signIn = async(req, res, next) => {
    try {
        const {email, password} = req.body;

        const user = User.findByEmail(email);
        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            const error = new Error('Invalid password');
            error.statusCode = 401;
            throw error;
        }

    const token = jwt.sign({userId: user.id}, JWT_SECRET, {expiresIn: JWT_EXPIRES_IN});
    const safeUser = User.findById(user.id);

    res.status(200).json({
        success: true,
        message: 'User signed in successfully',
        data: {
            token, 
            user: safeUser,
        }
    })
    
    } catch(error) {
        next(error);
    }
}

export const signOut = async(req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            message: 'User signed out successfully',
        });
    } catch (error) {
        next(error);
    }
}
