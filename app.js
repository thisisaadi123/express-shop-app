const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const cookieParser = require('cookie-parser');
const Tokens = require('csrf');
const errorController = require('./controllers/error');
const User = require('./models/user'); 

const store = new MongoDBStore({
  uri: 'mongodb+srv://aadi150906_db_user:7V4AdGkI3MOJKjrE@cluster0.6wt76dx.mongodb.net/shop',
  collection: 'sessions'
});

const app = express();
app.set('view engine', 'ejs');
app.set('views', 'views');

// routes
const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const authRoutes = require('./routes/auth');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ secret: 'mysecret', resave: false, saveUninitialized: false, store: store }));
app.use(cookieParser('mysecret'));

const tokens = new Tokens();

// ✅ Manual CSRF Protection Middleware
app.use((req, res, next) => {
  // Create a per-session secret if not already set
  if (!req.session.csrfSecret) {
    req.session.csrfSecret = tokens.secretSync();
  }

  // Generate a token for this request
  const csrfToken = tokens.create(req.session.csrfSecret);
  res.locals.csrfToken = csrfToken;

  // Verify for unsafe methods
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const sentToken = req.body._csrf || req.headers['x-csrf-token'];
    if (!sentToken || !tokens.verify(req.session.csrfSecret, sentToken)) {
      console.error('❌ Invalid CSRF token');
      return res.status(403).send('Invalid CSRF token');
    }
  }

  next();
});

// ✅ User middleware
app.use((req, res, next) => {
  if (!req.session.user) {
    return next();
  }
  User.findById(req.session.user._id)
    .then(user => {
      req.user = user;
      next();
    })
    .catch(err => console.log(err));
});

// ✅ Auth info middleware (no req.csrfToken() anymore)
app.use((req, res, next) => {
  res.locals.isAuthenticated = req.session.isLoggedIn;
  next();
});

app.use('/admin', adminRoutes);
app.use(shopRoutes);
app.use(authRoutes);
app.use(errorController.get404);

mongoose.connect('mongodb+srv://aadi150906_db_user:7V4AdGkI3MOJKjrE@cluster0.6wt76dx.mongodb.net/shop?retryWrites=true&w=majority')
  .then(() => {
    app.listen(3000, () => console.log('✅ Listening on port 3000'));
  })
  .catch(err => console.log(err));
