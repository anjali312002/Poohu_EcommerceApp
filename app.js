const express = require('express');
const app = express();
const flash = require("connect-flash");
const session = require("express-session");
const cookieParser = require('cookie-parser')
const path = require('path');
const isLoggedin = require("./middleware/isLoggedin")
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname,'public')));
app.set('view engine',"ejs");
const usermodel = require("./models/user-model");
const productmodel = require("./models/product-model")
require("dotenv").config();

const mongooseconnection = require('./config/mongoose-connection')
app.get("/",(req,res)=>{
    var isloggedin = false;
    res.render("index",{isloggedin});
})
app.get("/cart", isLoggedin, async function (req, res) {
   
    try {
         let user = await usermodel
            .findOne({ email: req.user.email })
            .populate("carts.product"); 
        // console.log("Cart items:", user.carts);
        const cartItem = user.carts; 
        res.render("cart", { cartItem});
    } 
    catch (error) {

        console.error("Error fetching cart:", error);
        res.status(500).send("Error fetch cart .");
    }
});
app.get("/search",isLoggedin,async function(req,res){
    const {query} = req.query ; 
    console.log(query)
    const totalproducts = await productmodel.find()
    const minprice = Math.min(...totalproducts.map(p=>p.price));
    const maxprice = Math.max(...totalproducts.map(p=>p.price))
    const {category,price} = req.query;
    let products = totalproducts
  
    if(query){
        products=products.filter(product=>{
           return product.productname.toLowerCase().includes(query.toLowerCase())||
            product.category.toLowerCase().includes(query.toLowerCase())
        })
    }
    if(category && category.length>0){
        const categories = Array.isArray(category) ? category : [category];
        products = products.filter(product=>{
          return  categories.includes(product.category)
        })
    }
    if(price){
        const maxPriceFilter = parseInt(price,10);
        products = products.filter(product=>product.price<=maxPriceFilter)
    }
try{
   
    var success=""
    
    res.render("shop",{products,success,totalproducts,minprice,maxprice});
}
catch(e){
    console.log("error in fetch",e);
    res.status(500).send("something went wrong")
}
})
app.use(
    session({
        secret: process.env.FLASH_KEY ,
        resave: false,
        saveUninitialized: true,
    })
);
app.use(flash());

const usersRoute=require("./routes/usersRouter");
const ownersRoute=require("./routes/ownersRouter")
const productsRoute=require("./routes/productsRouter");

app.use("/owners",ownersRoute);
app.use("/users",usersRoute);
app.use("/products",productsRoute);
app.listen(3000)