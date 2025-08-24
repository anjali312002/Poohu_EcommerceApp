const bcrypt = require('bcrypt')
const usermodel = require("../models/user-model")
const generateToken = require("../utils/generateToken")
module.exports.registerUser = async  function (req,res){
    try{
        let {email,username,password}=req.body;
        let createduser = await usermodel.findOne({email:email});
        if(createduser){
            console.log("createduser",createduser);
            return res.send("User alreadt exists!")
        }
        bcrypt.genSalt(10, function(err, salt) {
            bcrypt.hash(password, salt, async function(err, hash) {
                if(err){
                    return res.send(err.message);
                }
                 createduser = await usermodel.create({
                    email,
                    username,
                    password:hash
                });
                const token = generateToken(createduser);
                console.log("token",token);
                res.cookie("token",token,{httpOnly:true});
                res.redirect("/");
                res.status(201).json({message:"User created successfully",user:createduser});
    
            });
        });
       
       }
       catch(e){
        res.status(500).json({error:e.message})
       }
}
module.exports.loginUser = async function(req,res){
    try{
        let {email,password} = req.body;
        let existeduser = await usermodel.findOne({email:email})
        // console.log("existeduser",existeduser)
        if(!existeduser){
            return res.status(400).send("User dont exists")
        }
        bcrypt.compare(password, existeduser.password, function(err, result) {
            if(result){
                // I generally forget to set cookie hereee
                const token = generateToken(existeduser);
                res.cookie("token",token)
                res.redirect("/products/shop")
            }
            else{
                return res.status(400).send("Invalid email or password")
        }
        });
    }
    catch(e){
        res.status(500).send("Internal server error")
    }
}
module.exports.logoutUser=async function(req,res){
   
    if(req.cookies.token){
       res.cookie("token","");
       req.flash("success","Logout successfull")
    }
    res.redirect("/")
 
}
