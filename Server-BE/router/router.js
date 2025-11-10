import express from 'express';
import controllers from '../controllers/index.js';
import verifyToken from '../middleware/verifyToken.js';

const router = express.Router();

router.get('/', controllers.displayHome);

router.post('/signin', controllers.signin);

router.get('/users', verifyToken, controllers.getUsers);
router.get('/users/:id', verifyToken, controllers.getUserById);
router.post('/users', controllers.createUser);
router.put('/users/:id', verifyToken, controllers.updateUser);
router.delete('/users/:id', verifyToken, controllers.deleteUser);

export default router;
