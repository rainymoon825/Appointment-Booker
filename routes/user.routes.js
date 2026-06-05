import {Router} from 'express';

import authorize from '../middlewares/auth.middleware.js';
import {getUser, getUsers} from '../controllers/user.controller.js';

const userRouter = Router();

userRouter.get('/', getUsers);

userRouter.get('/:id', authorize, getUser); // :id <- dynamic parameter

export default userRouter; // unnamed default export (one per file); can have up to 100 named exports   
