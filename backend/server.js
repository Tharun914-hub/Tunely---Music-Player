require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());



mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => console.error('Database connection error:', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/playlists', require('./routes/playlists')); 
app.use('/api/songs', require('./routes/songs'));
app.use('/api/users', require('./routes/users'));
const PORT = 5000;
app.get('/',(req,res) =>{
    res.send("Backend Connected");
});

app.listen(PORT,()=>{
    console.log(`Server running on ${PORT}`);
})
