const jwt = require("jsonwebtoken");

module.exports = function isLoggedin(req,res,next){
    if(!req.cookies.token){
        req.flash("error","You need to login first!");
        return redirect("/");
    }
    try{
        let decoded = jwt.verify(req.cookies.token,process.env.JWT_TOKEN);
        req.user = decoded;
        next();
    }
    catch(e){
        req.flash("error","Something went wrong");
        res.redirect("/");
    }

}


