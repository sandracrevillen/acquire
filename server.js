// acquire/server.js

require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const acquireRouter = require('./routes/acquireRouter'); 

const PORT = 3001; 
const MONGO_URI = process.env.MONGO_URI; 

const app = express();
app.use(express.json());

app.use('/', acquireRouter);

// --- CONEXIÓN A MONGODB ---
if (!MONGO_URI) {
    console.error("FATAL ERROR: MONGO_URI is not defined.");
    process.exit(1);
}

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Successfully connected to MongoDB.');
        
        // --- INICIO DEL SERVIDOR ---
        app.listen(PORT, () => {
            console.log(`Acquire service running on internal port ${PORT}`); 
            console.log(`Ready to receive requests on external port 3001`);
        });
    })
    .catch(err => {
        console.error('Could not connect to MongoDB:', err.message);
        process.exit(1);
    });