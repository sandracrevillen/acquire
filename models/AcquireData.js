// acquire/models/AcquireData.js
const mongoose = require('mongoose');

const acquireSchema = new mongoose.Schema({
    // Estructura basada en la documentación de persistencia
    alias: { type: String, required: true }, // (Parte de kunnaMeta)
    targetDate: { type: Date, required: true }, //
    createdAt: { type: Date, default: Date.now },
    
    features: { type: Array, required: true }, //
    featureCount: { type: Number, required: true }, //
    scalerVersion: { type: String, required: true }, //

    dailyValues: { type: Array, required: true }, //
    daysUsed: { type: Array, required: true }, // (Parte de kunnaMeta)
    
    fetchMeta: { type: Object, required: true }, //
    kunnaMeta: { type: Object, required: true } //
});

module.exports = mongoose.model('AcquireData', acquireSchema, 'acquired_data');