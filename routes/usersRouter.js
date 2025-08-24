const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const cookieparser  = require('cookie-parser');
const usermodel = require("../models/user-model");
const productmodel = require("../models/product-model")
const generateToken = require("../utils/generateToken")
const {registerUser,loginUser,logoutUser}=require("../controllers/authControllers");
const isLoggedin = require('../middleware/isLoggedin');
router.use(cookieparser());

router.get("/",function(req,res){
    res.send("USER");
})
router.post("/register",registerUser);
router.post("/login",loginUser)
router.get("/logout",logoutUser);
router.get("/decreasecount/:id",isLoggedin,async function(req,res){
try{
let productid = req.params.id;
const user = await usermodel.findOne({email:req.user.email});

const product = user.carts.find((item) => item._id.toString() === productid.toString());
if(product && product.quantity>1){
    product.quantity-=1;
    await user.save();
}
res.redirect("/cart");
}
catch(e){
    res.status(500).send("Internal Server Error");
    console.log(e);
}
})
router.get("/increasecount/:id",isLoggedin,async function(req,res){
    try{
    let productid = req.params.id;
    const user = await usermodel.findOne({email:req.user.email})
    const cartItem = user.carts.find(item => item._id.toString()===productid.toString());
    if(!cartItem){
        return res.status(404).send("Product not found")
    }
    // console.log("user increment",user)
    const product = await productmodel.findById(cartItem.product._id);
    if(!product){
        return res.status(404).send("Product not found in inventory")
    }
    if(cartItem.quantity&&product.stockCount>0){
        cartItem.quantity+=1;
        product.stockCount-=1;
        await product.save();
        await user.save();
        req.flash("success","Item added");
    }
    else{
        req.flash("success","Out of Stock");
    }
    res.redirect("/cart");
   }

   catch(e){
    console.log("error in adding",e)
    res.status(500).send("Internal Server Error");
   }
})
router.get("/removeproduct/:id",isLoggedin,async function(req,res){
   try{
   const pro = req.params.id;
   const user = await usermodel.findOne({email:req.user.email}).populate("carts.product")
//    console.log("USERCARTS",user);
   const updatedcart = user.carts.filter((item)=>item._id.toString()!==pro.toString())
   const product =  productmodel.findById(pro);
//    console.log("product",product);
//    console.log("filter products",updatedcart);
   user.carts = updatedcart;
   await user.save();
   res.redirect("/cart")
   }
   catch(e){
    console.log(e);
    res.status(500).send("Internal error")
   }
})
router.get("/payments",isLoggedin,async function(req,res){
    const user = await usermodel.findOne({email:req.user.email}).populate("carts.product");
    // console.log("payment items",user.carts);
    const cartsItem  = user.carts;
    let totalprice=0;
    cartsItem.map((item)=>{
        totalprice+=item.quantity*item.product.price
    })
    res.render("payments",{cartsItem,totalprice});
})
router.post("/payment-success",isLoggedin,async function(req,res){
try{
    const user = await usermodel.findOne({email:req.user.email}).populate("carts.product");
    console.log("paymentsuccess",user)
    let totalprice=0;
    user.carts.map((item)=>{
        totalprice+=item.quantity*item.product.price;
    })
    const order = ({
        totalprice,
        products:user.carts.map(item=>{
          return{  product:item.product._id,
            quantity:item.quantity
          }
        })
    })
    user.orders.push(order);
    user.carts=[];
    await user.save();
    console.log("After order status of user model",user)
    res.redirect("/users/orders");
}
catch(e){
    console.log("Error in payment",e);
    res.status(500).send("Error in payment")
}
})
router.get("/orders",isLoggedin,function(req,res){
    res.render("congrats");
})
router.get("/myaccount",isLoggedin,async function(req,res){
const user = await usermodel.findOne({email:req.user.email}).populate("orders.products.product").populate("carts.product");
console.log("user accont",user);
let count =1;
res.render("myaccounts",{user,count});
})
module.exports = router;