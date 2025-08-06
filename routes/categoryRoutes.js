import express from 'express';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getHierarchicalCategories,
} from '../controllers/categoryController.js';
import { authorizeAdmin, protect } from '../middleware/authMiddleware.js';
import { getCoursesByCategory } from '../controllers/courseController.js';

const router = express.Router();

 
router.post('/',protect,authorizeAdmin, createCategory);

router.get('/', getAllCategories);
 
router.get('/:id',protect,authorizeAdmin, getCategoryById);
 
router.put('/:id',protect,authorizeAdmin, updateCategory);

 
router.delete('/:id',protect,authorizeAdmin, deleteCategory);
 
router.get('/hierarchy',protect,authorizeAdmin, getHierarchicalCategories);

export default router;
