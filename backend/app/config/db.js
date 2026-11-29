const { MongoClient } = require('mongodb');

let db = null;
let client = null;

const connectDB = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library_management";
        client = new MongoClient(MONGO_URI);
        await client.connect();
        db = client.db();
        console.log(`✅ MongoDB Connected (Native) thành công`);
        return db;
    } catch (error) {
        console.error(`❌ Lỗi kết nối MongoDB: ${error.message}`);
        process.exit(1);
    }
};

const getDb = () => {
    if (!db) {
        throw new Error("Database has not been initialized. Call connectDB first.");
    }
    return db;
};

connectDB.getDb = getDb;

module.exports = connectDB;