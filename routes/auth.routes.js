import { Router } from 'express';

import { signUp, signIn, signOut } from '../controllers/auth.controller.js';

const authRouter = Router();

authRouter.post('/sign-up', signUp); // logic can get super complicated, so use controller
authRouter.post('/sign-in', signIn);
authRouter.post('/sign-out', signOut);

export default authRouter;