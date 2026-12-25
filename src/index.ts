import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import livrosRouter from './routes/livros';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const mongodbUri = process.env.MONGODB_URI || '';

app.use(express.json());


app.get("/", (req, res) => {
    res.send("Start");
})

app.use('/livros', livrosRouter);

async function start() {
    if (!mongodbUri) throw new Error('MONGODB_URI obrigatória');
    await mongoose.connect(mongodbUri);
    app.listen(PORT, HOST, () => console.log('API pronta'));
}

start().catch(() => {
    console.error('Falha ao iniciar API: verifique MONGODB_URI e a conexão.');
    process.exit(1);
});