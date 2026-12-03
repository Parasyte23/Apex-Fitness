const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
    id: { type: String, required: true }, // To identify what we are counting (e.g., 'memberId')
    seq: { type: Number, default: 10000 } // Our starting sequence number
});

module.exports = mongoose.model('Counter', counterSchema);