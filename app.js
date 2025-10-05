const path = require('path');
const express = require('express');
const mongoose=require('mongoose');
const session=require('express-session');
const MongoDBStore=require('connect-mongodb-session')(session);
const { csrfSync } = require('csrf-sync');
const errorController = require('./controllers/error');
const User=require('./models/user'); 
const store=new MongoDBStore({
  uri:'mongodb+srv://aadi150906_db_user:7V4AdGkI3MOJKjrE@cluster0.6wt76dx.mongodb.net/shop',
  collection:'sessions'
})
const { csrfSynchronisedProtection } = csrfSync({
getTokenFromRequest: (req) => req.body['CSRFToken']
});
const app = express();
app.set('view engine', 'ejs');
app.set('views', 'views');
const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const authRoutes=require('./routes/auth');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({secret:'my secret',resave:false,saveUninitialized:false,store:store}));
app.use(csrfSynchronisedProtection);
app.use((req,res,next)=>{
      if (!req.session.user)
      {
        return next();
      }
      User.findById(req.session.user._id)
        .then(user=> {
          req.user=user;
          next();
        })
        .catch(err => console.log(err));
})
app.use((req,res,next)=>{
  res.locals.isAuthenticated=req.session.isLoggedIn;
  res.locals.csrfToken=req.csrfToken();
  next();
})
app.use('/admin', adminRoutes);
app.use(shopRoutes); 
app.use(authRoutes);
app.use(errorController.get404);

mongoose.connect('mongodb+srv://aadi150906_db_user:7V4AdGkI3MOJKjrE@cluster0.6wt76dx.mongodb.net/shop?retryWrites=true&w=majority&appName=Cluster0').then(result => {
    
    app.listen(3000, () => {

      console.log("Listening on port 3000");
    });
  })
  .catch(err => {
    console.log(err);
  });
