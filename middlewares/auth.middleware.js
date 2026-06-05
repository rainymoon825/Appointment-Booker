import jwt from 'jsonwebtoken'

import {JWT_SECRET} from '../config/env.js'
import User from '../models/user.model.js';

// someone is making a request get user details -> authorize middle -> verify -> if valid -> next -> get userdetails

const authorize = async(req, res, next) => {
    try {
        let token;

        if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')) { // token looks like "Bearer rejwijfweoajfeiowajo"
            token = req.headers.authorization.split(' ')[1];
        } else 
            return res.status(401).json({message: 'Unauthorized'});

        const decoded = jwt.verify(token, JWT_SECRET);

        const user = User.findById(decoded.userId);

        if (!user) return res.status(401).json({message: 'Unauthorized'});

        req.user = user;

        next();

    } catch (error) {
        res.status(401).json({message: 'Unauthorized', error: error.message });
    }
}

export default authorize;
