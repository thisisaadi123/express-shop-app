const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('../models/product');

const userId = '692c45d2f73499f3b9cf0530'; // aadi150906@gmail.com

const products = [
    {
        title: 'A Book',
        price: 12.99,
        description: 'This is an awesome book!',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/03/31/20/51/book-1296045_960_720.png',
        userId: userId
    },
    {
        title: 'Laptop',
        price: 999.99,
        description: 'A high-performance laptop.',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/03/27/07/12/apple-1282241_1280.jpg',
        userId: userId
    },
    {
        title: 'Smartphone',
        price: 699.99,
        description: 'The latest smartphone.',
        imageUrl: 'https://cdn.pixabay.com/photo/2016/11/29/05/08/apple-1867461_1280.jpg',
        userId: userId
    }
];

mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        return Product.countDocuments();
    })
    .then(count => {
        if (count > 0) {
            console.log('Products already exist. Skipping seed.');
            return;
        }
        return Product.insertMany(products);
    })
    .then(result => {
        if (result) {
            console.log('Created products!');
        }
        mongoose.disconnect();
    })
    .catch(err => {
        console.log(err);
        mongoose.disconnect();
    });
