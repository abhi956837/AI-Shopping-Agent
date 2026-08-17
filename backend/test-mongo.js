require('dotenv').config();
const mongoose = require('mongoose');

const uri = 'mongodb://abhikumar956837_db_user:ajoWKepquvxLJxEq@ac-g4lzxdn-shard-00-00.aejbpwo.mongodb.net:27017,ac-g4lzxdn-shard-00-01.aejbpwo.mongodb.net:27017,ac-g4lzxdn-shard-00-02.aejbpwo.mongodb.net:27017/shopping_db?ssl=true&authSource=admin&retryWrites=true&w=majority';
console.log('Connecting to Standard URI...');

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, family: 4 })
  .then(() => {
    console.log('Success!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Detailed Error:', err);
    process.exit(1);
  });
