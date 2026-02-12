import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import produtosRouter from './routes/produtos';
import vendasRouter from './routes/vendas';
import clientesRouter from './routes/clientes';
import insightsRouter from './routes/insights';

dotenv.config({ path: '../.env' });

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/produtos', produtosRouter);
app.use('/api/vendas', vendasRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/insights', insightsRouter);

const PORT = process.env.PORTA || 4000;
app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT}`));
