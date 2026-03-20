const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Erro ao conectar no MongoDB: ${error.message}`);
        // Encerra o processo se não conseguir conectar ao banco — não faz sentido continuar
        process.exit(1);
    }
};

module.exports = connectDB;
