require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);
console.log(process.env.MONGODB_URI ? 'MongoDB connection string loaded': 'MongoDB connection string missing');

const express = require('express');
const cors  = require('cors');
const app = express();
app.use(cors());
app.use(express.json('images'));
app.use(express.static('images') )
const db = client.db('after_school');
app.use((req, res, next) =>{
    console.log(req.method, req.url);
    next();
});
app.get('/',(req, res) =>{
    res.send('After School Services is running')
});
app.get('/lessons', async (req, res) => {
    const lessons = await db.collection('lesson').find().toArray();
    res.json(lessons);
});
app.post('/orders' , async (req, res) => {
    const order = req.body;
    await db.collection('order').insertOne(order);
    res.send('Order saved successfully');
});
app.put('/lessons/:id', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).send('Invalid lesson ID');
    }
    const id = new ObjectId(req.params.id);

    await db.collection('lesson').updateOne({ _id: id }, { $set: req.body });

    res.send('Lesson updated successfully');
} );
async function startServer() {
    try {
        await client.connect();
        console.log('Connected to MongoDB Atlas');

    app.listen( process.env.PORT || 3000, ()=> {
        console.log('Server is running on port 3000');
    });
 } catch (error) {
        console.error('Error connecting to MongoDB Atlas:', error.message);
    }
}

startServer();