require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');

const DB_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library_management";

const seedPhieuMuonOnly = async () => {
    const client = new MongoClient(DB_URI);
    try {
        await client.connect();
        const db = client.db();
        console.log("🟢 Kết nối thành công. Đang lấy danh sách Sách và Độc giả...");

        const [sachs, docGias] = await Promise.all([
            db.collection('sach').find({}).toArray(),
            db.collection('docgia').find({}).toArray()
        ]);

        if (sachs.length === 0 || docGias.length === 0) {
            console.log("❌ Không tìm thấy Sách hoặc Độc giả trong CSDL. Hãy chạy seed toàn bộ trước!");
            return;
        }

        console.log(`📋 Đã tìm thấy ${sachs.length} sách và ${docGias.length} độc giả. Đang reset danh sách phiếu mượn...`);
        await db.collection('phieumuon').deleteMany({});

        const today = new Date();
        const phieuMuons = [];

        for (let i = 0; i < 50; i++) {
            const randomDocGia = docGias[Math.floor(Math.random() * docGias.length)]._id;
            const randomSach = sachs[Math.floor(Math.random() * sachs.length)]._id;

            const r = Math.random();
            let trangThai = 'DANG_MUON';
            let ngayMuon = null;
            let hanTra = null;
            let ngayTraThucTe = null;
            let tienPhat = 0;
            let daThanhToanPhat = false;
            let createdAt = null;
            let updatedAt = null;

            if (r < 0.20) {
                // Yêu cầu chờ duyệt: Chỉ mới tạo gần đây, chưa duyệt (chưa có ngày mượn/hạn trả)
                trangThai = 'CHO_DUYET';
                const daysAgo = Math.floor(Math.random() * 3); // 0 đến 2 ngày trước
                createdAt = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                updatedAt = createdAt;
            } else if (r < 0.40) {
                // Đã hủy: Bị hủy lúc chờ duyệt
                trangThai = 'DA_HUY';
                const daysAgo = Math.floor(Math.random() * 30) + 1; // 1 đến 30 ngày trước
                createdAt = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                updatedAt = createdAt;
            } else if (r < 0.80) {
                // Đã trả: Đã được duyệt mượn và đã trả hoàn tất
                trangThai = 'DA_TRA';
                const daysAgo = Math.floor(Math.random() * 80) + 5; // mượn cách đây 5 đến 85 ngày trước
                ngayMuon = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);
                
                // Ngày trả thực tế phải từ ngày mượn cho tới thời điểm hiện tại (today)
                const maxReturnedDays = Math.max(1, daysAgo);
                const returnedDays = Math.floor(Math.random() * maxReturnedDays) + 1;
                ngayTraThucTe = new Date(ngayMuon.getTime() + returnedDays * 24 * 60 * 60 * 1000);

                if (ngayTraThucTe > hanTra) {
                    const treHanDays = Math.ceil((ngayTraThucTe.getTime() - hanTra.getTime()) / (24 * 60 * 60 * 1000));
                    tienPhat = treHanDays * 5000;
                    daThanhToanPhat = Math.random() > 0.3; // 70% đã thanh toán tiền phạt
                }
                createdAt = ngayMuon;
                updatedAt = ngayTraThucTe;
            } else {
                // Đang mượn: Có thể chưa trễ hạn hoặc đã trễ hạn nhưng chưa trả
                trangThai = 'DANG_MUON';
                const daysAgo = Math.floor(Math.random() * 25) + 1; // mượn cách đây 1 đến 25 ngày
                ngayMuon = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
                hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);

                if (today > hanTra) {
                    const treHanDays = Math.ceil((today.getTime() - hanTra.getTime()) / (24 * 60 * 60 * 1000));
                    tienPhat = treHanDays * 5000;
                }
                createdAt = ngayMuon;
                updatedAt = ngayMuon;
            }

            phieuMuons.push({
                maDocGia: randomDocGia,
                maSach: randomSach,
                ngayMuon,
                hanTra,
                ngayTraThucTe,
                trangThai,
                tienPhat,
                daThanhToanPhat,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'KHONG',
                createdAt,
                updatedAt
            });
        }

        await db.collection('phieumuon').insertMany(phieuMuons);
        console.log("✅ ĐÃ RESET VÀ TẠO MỚI PHIẾU MƯỢN THÀNH CÔNG (Không ảnh hưởng đến Độc giả & Sách)!");
    } catch (error) {
        console.error("❌ Lỗi Seed Phiếu Mượn:", error);
    } finally {
        await client.close();
        process.exit();
    }
};

seedPhieuMuonOnly();
