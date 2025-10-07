const bcrypt=require('bcryptjs');
const User = require('../models/user');
const nodemailer=require('nodemailer');
const sgMail = require('@sendgrid/mail');
const crypto=require('crypto');
const exValidatorRes = require('express-validator').validationResult
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
exports.getLogin = (req, res, next) => {
  let message=req.flash('error');
  if (message.length>0)
  {
    message=message[0];
  }
  else
  {
    message=null;
  }
  res.render('auth/login', {
    path: '/login',
    pageTitle: 'Login',
    errorMessage:message
  });
};

exports.getSignup = (req, res, next) => {
  let message=req.flash('error');
  if (message.length>0)
  {
    message=message[0];
  }
  else
  {
    message=null;
  }
  res.render('auth/signup', {
    path: '/signup',
    pageTitle: 'Signup',
    errorMessage:message
  });
};

exports.postLogin = (req, res, next) => {
  const email=req.body.email;
  const password=req.body.password;

  User.findOne({email:email})
    .then(user => {
      if (!user)
      {
        req.flash('error','Invalid Email/Password');
        return res.redirect('/login');
      }
      bcrypt.compare(password,user.password).then(doMatch=>{
        //matching and non matching case for passwords doMatch true means passwords are same
        if (doMatch)
        {
          req.session.isLoggedIn = true;
          req.session.user = user;
          return req.session.save(err => {
            console.log(err);
            res.redirect('/');
      });
        }
        req.flash('error','Invalid Email/Password');
        return res.redirect('/login');  
      }
      ).catch(err=>{
        console.log(err);
        res.redirect('/login');
      })
    })
    .catch(err => console.log(err));
};

exports.postSignup = async (req, res, next) => {
  const { email, password, confirmPassword } = req.body;
  const errors = exValidatorRes(req);
  if (!errors.isEmpty()) {
    console.log(errors.array())
    return res.status(422).render("auth/signup", {
      path: "/signup",
      pageTitle: "Signup",
      errorMessage: errors.array()[0].msg
    });
  }
  if (password !== confirmPassword) {
    req.flash('error', 'Passwords do not match');
    return res.redirect('/signup');
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email exists already, please pick a different one');
      return res.redirect('/signup');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({
      email,
      password: hashedPassword,
      cart: { items: [] }
    });
    await user.save();

    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL, // must be verified
      subject: 'Sign-Up Succeeded',
      text: 'Hello! Welcome to our shop :)',
      html: '<h1>You Successfully Signed Up!</h1>'
    };

    try {
      await sgMail.send(msg);
      console.log('Sign-up email sent successfully');
    } catch (emailError) {
      console.error('SendGrid email failed:', emailError);
      // Do NOT throw here, signup is already successful
    }

    return res.redirect('/login');
  } catch (err) {
    console.error('Signup process error:', err);
    if (!res.headersSent) {
      req.flash('error', 'Something went wrong. Please try again.');
      return res.redirect('/signup');
    }
  }
};


exports.postLogout = (req, res, next) => {
  req.session.destroy(err => {
    console.log(err);
    res.redirect('/');
  });
};

exports.getReset=(req,res,next)=>{
  let message=req.flash('error');
  if (message.length>0)
  {
    message=message[0];
  }
  else
  {
    message=null;
  }
  res.render('auth/reset', {
    path: '/reset',
    pageTitle: 'Reset Password',
    errorMessage:message
  });
}

exports.postReset = async (req, res, next) =>
{
  try
  {
    const buffer = await crypto.randomBytesSync ? crypto.randomBytesSync(32) : await new Promise((resolve, reject) =>
    {
      crypto.randomBytes(32, (err, buf) =>
      {
        if (err) reject(err);
        else resolve(buf);
      });
    });

    const token = buffer.toString('hex');
    const user = await User.findOne({ email: req.body.email });

    if (!user)
    {
      req.flash('error', 'No account with that email found');
      return res.redirect('/reset');
    }

    user.resetToken = token;
    user.resetTokenExpiration = Date.now() + 3600000; // 1 hour
    await user.save();

    const msg = {
      to: req.body.email,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'Password Reset',
      text: 'Reset Your Password',
      html: `
        <p>You requested a password reset</p>
        <p>Click this <a href="http://localhost:3000/reset/${token}">link</a> to set a new password</p>
      `
    };

    try
    {
      await sgMail.send(msg);
      console.log('Password Reset email sent successfully');
      req.flash('success', 'Check your email for password reset link');
    }
    catch (emailError)
    {
      console.error('SendGrid email failed:', emailError);
      req.flash('error', 'Failed to send reset email. Try again later.');
    }

    return res.redirect('/');
  }
  catch (err)
  {
    console.error(err);
    res.redirect('/reset');
  }
};

exports.getNewPassword=(req,res,next)=>{
  const token=req.params.token;
  User.findOne({
    resetToken:token,
    resetTokenExpiration:{
      $gt:Date.now()
    }
  }).then(user=>{
  let message=req.flash('error');
  if (message.length>0)
  {
    message=message[0];
  }
  else
  {
    message=null;
  }
   res.render('auth/new-password', {
    path: '/new-password',
    pageTitle: 'New Password',
    errorMessage:message,
    userId:user._id.toString(),
    passwordToken:token
  });
  }).catch(err=>{
    console.log(err);
  })
  
}

exports.postNewPassword=(req,res,next)=>{
  const newPassword=req.body.password;
  const userId=req.body.userId;
  const passwordToken=req.body.passwordToken;
  let resetUser;
  User.findOne({
    resetToken:passwordToken,
    resetTokenExpiration:{
      $gt:Date.now()
    },
    _id:userId
  }).then(user=>{
     if (!user) {
        req.flash('error', 'Invalid or expired token. Please reset again.');
        return res.redirect('/reset');
      }
    resetUser=user; //we need this to access the user in the next then block
    return bcrypt.hash(newPassword,12)
  }).then(hashedPassword=>{
    resetUser.password=hashedPassword;
    resetUser.resetToken=undefined;
    resetUser.resetTokenExpiration=undefined;
    return resetUser.save();
  }).then(result=>{
    res.redirect('/login');
  }).catch(err=>{
    console.log(err);
  })
}