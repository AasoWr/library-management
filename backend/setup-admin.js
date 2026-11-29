require('dotenv').config();
const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');

const DB_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library_management";

async function main() {
    const client = new MongoClient(DB_URI);
    try {
        await client.connect();
        const db = client.db();
        console.log("⏳ Đang kết nối DB. Đang tạo Admin...");

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("123456", salt);

        await db.collection('nhanvien').findOneAndUpdate(
            { soDienThoai: "0999999999" },
            {
                $set: {
                    hoTenNV: "Admin",
                    soDienThoai: "0999999999",
                    password: hashedPassword,
                    chucVu: "Quản trị viên",
                    updatedAt: new Date()
                },
                $setOnInsert: {
                    hinhAnh: "",
                    createdAt: new Date()
                }
            },
            { upsert: true, returnDocument: 'after' }
        );

        console.log("✅ TẠO ADMIN THÀNH CÔNG!");
        console.log("👉 SĐT đăng nhập: 0999999999");
        console.log("👉 Mật khẩu: 123456");
        process.exit(0);
    } catch (err) {
        console.error("❌ Lỗi:", err);
        process.exit(1);
    } finally {
        await client.close();
    }
}

main();