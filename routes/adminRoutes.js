import express from 'express';
import { loginAdmin, logoutAdmin } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

 
router.post('/login', loginAdmin);

 
router.post('/logout', logoutAdmin);
router.get('/get-admin-profile',protect,async(req,res)=>{
    try {
    
        res.status(200).json({status:true,admin:req.admin})
   
        
    } catch (error) {
        
    }
})

export default router;
