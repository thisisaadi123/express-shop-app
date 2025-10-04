const path = require('path');
const express = require('express');
const router = express.Router();
const authController=require('./../controllers/auth');
router.get('/login',authController.getLogin);
router.post('/login',authController.postLogin);
router.post('/login',authController.postLogout);
module.exports=router;