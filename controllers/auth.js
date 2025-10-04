exports.getLogin = (req, res, next) => {
      res.render('auth/login', {
        path: '/login',
        pageTitle: 'Login',
        isAuthenticated: req.cookies.isLoggedIn === 'true'
      });
};

exports.postLogin=(req,res,next)=>{
  res.cookie('isLoggedIn', 'true', { httpOnly: true }); 
  res.redirect('/');
}