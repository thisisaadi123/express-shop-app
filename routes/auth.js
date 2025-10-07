const express = require('express');
const exValidator = require('express-validator');
const authController = require('../controllers/auth');
const router = express.Router();
router.get('/login', authController.getLogin);

router.get('/signup', authController.getSignup);

router.post('/login', authController.postLogin);

router.post("/signup", [exValidator.check('email').isEmail().withMessage('Please Enter a Valid Email').custom((value,{req})=>{
    if (value==='test@test.com')
    {
        throw new Error('This email address is forbidden');
    }
    return true;
}),exValidator.body('password','Please Enter a password with only numbers and text and at atleast 5 characters long').isLength({min:5}).isAlphanumeric()] , authController.postSignup); //custom is user defined validation

router.post('/logout', authController.postLogout);

router.get('/reset',authController.getReset);

router.post('/reset',authController.postReset);

router.get('/reset/:token',authController.getNewPassword);

router.post('/new-password',authController.postNewPassword);

module.exports = router;