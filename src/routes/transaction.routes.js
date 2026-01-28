import express from 'express';
import {
  createTransaction,
  returnProduct
} from '../controllers/transaction.controller.js';

const router = express.Router();


router.post('/', createTransaction);


router.put('/:id/return', returnProduct);

export default router;
