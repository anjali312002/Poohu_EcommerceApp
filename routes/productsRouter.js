const express = require('express')
const router = express.Router();
const usermodel = require("../models/user-model")
const productmodel = require("../models/product-model")
const isLoggedin = require("../middleware/isLoggedin")

const mongoose = require('mongoose')
router.get("/",function(req,res){
    // let errors = req.flash("error");
    res.send("index",{errors});
   
})
router.get("/shop", isLoggedin, async function (req, res) {
    try {
        let success = req.flash("success");
        const products = await productmodel.find();
        const totalproducts = products;
        const defaultprice= 500
        const minprice = Math.min(...totalproducts.map(p=>p.price));
        const maxprice = Math.max(...totalproducts.map(p=>p.price))
        res.render("shop", { products, success,totalproducts,minprice,maxprice,defaultprice });
    } catch (error) {
        console.error("Error fetching products:", error);
        req.flash("error", "Unable to load products at this time");
        res.redirect("/"); // Redirect to the home page or an error page
    }
});

router.get("/addtocart/:id",isLoggedin,async function(req,res){
    
    try {
        const proid = req.params.id; 
        console.log("User email:", req.user.email);
        
        const user = await usermodel.findOne({ email: req.user.email });
        if (!user) {
            req.flash("error", "User not found");
            return res.redirect("/products/shop");
        }
   
        // Add the product ID to the user's cart
        const pro = await productmodel.findById(proid);
      
        const existingProduct = user.carts.find(item => item.product.toString() === proid);

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            user.carts.push({ product: pro._id, quantity: 1 });
        }
        await user.save();

        req.flash("success", "Product added to cart successfully");
        res.redirect("/products/shop");
    } 
    catch (error) {
        console.error("Error adding product to cart:", error);
        req.flash("error", "An error occurred while adding the product to the cart");
        res.redirect("/products/shop");
    }
})
module.exports = router;