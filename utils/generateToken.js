const jwt = require('jsonwebtoken')
function generateToken(user){
   
    return jwt.sign({email:user.email,id:user._id},process.env.JWT_TOKEN);
}
// generateToken(user)
module.exports = generateToken;