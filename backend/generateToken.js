const jwt = require('jsonwebtoken');
require('dotenv').config();

// Replace with your actual secret from the .env file
const secret = process.env.JWT_SECRET || 'your_jwt_secret';

// Payload for the token
const payload = {
    id: "user_id", // Replace with actual user ID
    role: "admin" // Replace with the user's role
};

// Generate the token
const token = jwt.sign(payload, secret, { expiresIn: '1h' });

console.log("Generated Token:", token);