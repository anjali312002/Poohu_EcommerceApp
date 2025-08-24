
const mongoose = require('mongoose')
const userSchema = mongoose.Schema({
    username:String,
    email:String,
    password:String,
    carts: [
     {
         product: { 
          type: mongoose.Schema.Types.ObjectId,
           ref: "product" }, 
         quantity: { type: Number, default: 1, min: 1 } 
     }
    ],
     Contact:Number,
     orders:[
    {
        totalprice:{type:Number},
        orderDate:{
            type:Date,
            default:Date.now,
        },
        products:[{       
         product:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"product",
         },
         quantity:Number,

        }],
     }], 
     picture:String
});
module.exports = mongoose.model("user",userSchema);












