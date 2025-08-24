const express = require("express")
const router = express.Router();
const ownermodel = require("../models/owner-model")
const upload = require("../config/multer-config");
const productmodel = require("../models/product-model");
const isLoggedin = require("../middleware/isLoggedin");
console.log(process.env.NODE_ENV)
if(process.env.NODE_ENV === 'development'){
    router.post("/create",async function(req,res){
        let owner = await ownermodel.find();
        console.log("owner",owner)
        if(owner.length>0){
            return res.status(503).send("You dont have permission to create new owner");
        }

        let {username,email,password} = req.body;
        owner = await ownermodel.create({
            username,
            email,
            password
        })
        res.send("created")
    })
} 
router.post("/",async function(req,res){
   const{email,username,password} = req.body;
   const owners = await ownermodel.find();
   if(owners.length ===0){
    ownermodel.create({
        email,username,password
    });
    res.send("created successfully ")
   }
   else{
    res.send("Only one adminn")
   }
   
})
router.get("/admin",async function(req,res){
    let success = req.flash("success")
    res.render("admin",{success});
})
router.post("/createproducts",isLoggedin,upload.single('productimg'),async function(req,res){
 try{
    const user = await ownermodel.findOne({email:req.user.email});
    console.log("owner",user)
    if(!user){
        res.status(500).send("Cant create product")
    }

    const {productname,price,discount,category,stockCount} = req.body;
    let product = await productmodel.create({

        productname,
        price,
        discount,
        category,
        stockCount,
        productimg:req.file.buffer
    })
    req.flash("success","Product created successfully!")
    res.redirect("/owners/admin")
    
 }
 catch(e){
     res.status(500).send("Cant create product")
 }
})



module.exports = router;