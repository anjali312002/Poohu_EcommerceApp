const mongoose = require('mongoose');
const config = require('config');

const dbgr = require("debug")("development:mongoose")


mongoose.connect(`${config.get('MONGODB_URI')}/EcommerceApp`)
.then(()=>{
dbgr('connected');
})
.catch((e)=>{
    console.log(e);
})
module.exports = mongoose.connection;

//  $env:DEBUG="development:*" --- to run env variables


//  $env:NODE_ENV="development"--- to set  node env variables