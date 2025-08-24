
const mongoose = require('mongoose');
const productSchema = mongoose.Schema({
 
    productimg:Buffer,
    productname:String,
    price:Number,
    stockCount: { type: Number, default: 0 ,min:0},
    discount:[{
        type:Number,
        default:0
    }],
    category:String
   
})
module.exports = mongoose.model("product",productSchema);









// module.exports = mongoose.exports(product,productSchema);

// Image
// prodname
// Price
// discount
// bgcolor
// panelcolor
// textcolor
