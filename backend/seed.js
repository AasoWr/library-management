require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcrypt');

const DB_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/library_management";

const seedData = async () => {
    const client = new MongoClient(DB_URI);
    try {
        await client.connect();
        const db = client.db();
        console.log("🟢 Kết nối thành công. Đang làm mới toàn bộ dữ liệu mẫu...");

        await Promise.all([
            db.collection('nhanvien').deleteMany({}),
            db.collection('nhaxuatban').deleteMany({}),
            db.collection('sach').deleteMany({}),
            db.collection('docgia').deleteMany({}),
            db.collection('phieumuon').deleteMany({}),
            db.collection('caidathethong').deleteMany({})
        ]);

        const salt = await bcrypt.genSalt(10);
        const hashedAdminPwd = await bcrypt.hash("admin123", salt);
        const hashedUserPwd = await bcrypt.hash("123456", salt);

        // 1. Tạo Admin / Thủ thư
        await db.collection('nhanvien').insertOne({
            hoTenNV: "Thủ Thư Trưởng",
            chucVu: "Quản trị viên",
            diaChi: "Khu II, Đường 3/2, Ninh Kiều, Cần Thơ",
            soDienThoai: "0999999999",
            password: hashedAdminPwd,
            hinhAnh: "",
            createdAt: new Date(),
            updatedAt: new Date()
        });

        // 2. Tạo danh sách Nhà Xuất Bản mới
        const nxbs = [
            { _id: new ObjectId(), tenNXB: "NXB Khoa Học & Kỹ Thuật", diaChi: "70 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội", createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenNXB: "NXB Đại Học Quốc Gia", diaChi: "Phường Linh Trung, TP. Thủ Đức, TP.HCM", createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenNXB: "NXB Tri Thức", diaChi: "53 Nguyễn Du, Hai Bà Trưng, Hà Nội", createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenNXB: "NXB Thế Giới", diaChi: "46 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội", createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenNXB: "NXB Lao Động", diaChi: "175 Giảng Võ, Đống Đa, Hà Nội", createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenNXB: "NXB Hội Nhà Văn", diaChi: "65 Nguyễn Du, Hai Bà Trưng, Hà Nội", createdAt: new Date(), updatedAt: new Date() }
        ];
        await db.collection('nhaxuatban').insertMany(nxbs);

        // 3. Tạo 16 đầu sách mới kèm ảnh bìa tại /uploads/covers/
        const sachs = [
            { _id: new ObjectId(), tenSach: "Clean Code: Nghệ Thuật Viết Mã Sạch", tacGia: "Robert C. Martin", maNXB: nxbs[0]._id, namXuatBan: 2022, donGia: 245000, soQuyen: 12, soQuyenHienTai: 10, hinhAnh: "/uploads/covers/clean-code.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Thiết Kế Hệ Thống Dữ Liệu Quy Mô Lớn", tacGia: "Martin Kleppmann", maNXB: nxbs[0]._id, namXuatBan: 2023, donGia: 320000, soQuyen: 8, soQuyenHienTai: 7, hinhAnh: "/uploads/covers/he-thong-du-lieu-lon.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Tâm Lý Học Về Tiền", tacGia: "Morgan Housel", maNXB: nxbs[4]._id, namXuatBan: 2021, donGia: 165000, soQuyen: 18, soQuyenHienTai: 16, hinhAnh: "/uploads/covers/tam-ly-hoc-ve-tien.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Atomic Habits: Thói Quen Nguyên Tử", tacGia: "James Clear", maNXB: nxbs[3]._id, namXuatBan: 2022, donGia: 189000, soQuyen: 20, soQuyenHienTai: 18, hinhAnh: "/uploads/covers/thoi-quen-nguyen-tu.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Tư Duy Nhanh Và Chậm", tacGia: "Daniel Kahneman", maNXB: nxbs[2]._id, namXuatBan: 2020, donGia: 230000, soQuyen: 14, soQuyenHienTai: 13, hinhAnh: "/uploads/covers/tu-duy-nhanh-va-cham.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Sapiens: Lược Sử Loài Người", tacGia: "Yuval Noah Harari", maNXB: nxbs[2]._id, namXuatBan: 2021, donGia: 210000, soQuyen: 15, soQuyenHienTai: 14, hinhAnh: "/uploads/covers/sapiens-luoc-su.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Lập Trình JavaScript Hiện Đại", tacGia: "Trần Quang Minh", maNXB: nxbs[1]._id, namXuatBan: 2024, donGia: 175000, soQuyen: 22, soQuyenHienTai: 21, hinhAnh: "/uploads/covers/lap-trinh-js-hien-dai.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Nhập Môn Thuật Toán & Cấu Trúc Dữ Liệu", tacGia: "Thomas H. Cormen", maNXB: nxbs[1]._id, namXuatBan: 2022, donGia: 295000, soQuyen: 10, soQuyenHienTai: 9, hinhAnh: "/uploads/covers/thuat-toan-ung-dung.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Cây Cam Ngọt Của Tôi", tacGia: "José Mauro de Vasconcelos", maNXB: nxbs[5]._id, namXuatBan: 2020, donGia: 108000, soQuyen: 25, soQuyenHienTai: 24, hinhAnh: "/uploads/covers/cay-cam-ngot-cua-toi.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Thiết Kế Giao Diện Số & Trải Nghiệm Người Dùng", tacGia: "Don Norman", maNXB: nxbs[3]._id, namXuatBan: 2023, donGia: 198000, soQuyen: 12, soQuyenHienTai: 12, hinhAnh: "/uploads/covers/nha-thiet-ke-giao-dien.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Chiến Binh Cầu Vồng", tacGia: "Andrea Hirata", maNXB: nxbs[5]._id, namXuatBan: 2019, donGia: 125000, soQuyen: 16, soQuyenHienTai: 15, hinhAnh: "/uploads/covers/chien-binh-cau-vong.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Trí Tuệ Nhân Tạo Thực Chiến", tacGia: "Nguyễn Hải Đăng", maNXB: nxbs[1]._id, namXuatBan: 2025, donGia: 260000, soQuyen: 10, soQuyenHienTai: 9, hinhAnh: "/uploads/covers/tri-tue-nhan-tao.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Kinh Tế Học Hài Hước", tacGia: "Steven D. Levitt", maNXB: nxbs[4]._id, namXuatBan: 2021, donGia: 145000, soQuyen: 14, soQuyenHienTai: 14, hinhAnh: "/uploads/covers/kinh-te-hoc-hai-huoc.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Tuổi Trẻ Đáng Giá Bao Nhiêu", tacGia: "Rosie Nguyễn", maNXB: nxbs[5]._id, namXuatBan: 2020, donGia: 95000, soQuyen: 30, soQuyenHienTai: 29, hinhAnh: "/uploads/covers/tuoi-tre-dang-gia.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Kiến Trúc Phần Mềm Sạch", tacGia: "Robert C. Martin", maNXB: nxbs[0]._id, namXuatBan: 2023, donGia: 255000, soQuyen: 9, soQuyenHienTai: 9, hinhAnh: "/uploads/covers/kien-truc-phan-mem.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), tenSach: "Điện Toán Đám Mây & Microservices", tacGia: "Lê Bảo Long", maNXB: nxbs[0]._id, namXuatBan: 2024, donGia: 280000, soQuyen: 11, soQuyenHienTai: 11, hinhAnh: "/uploads/covers/du-lieu-lon-va-cloud.png", trangThai: true, createdAt: new Date(), updatedAt: new Date() }
        ];
        await db.collection('sach').insertMany(sachs);

        // 4. Tạo 10 Độc giả mới
        const docGias = [
            { _id: new ObjectId(), hoLot: "Phạm Quốc", ten: "Huy", dienThoai: "0912345678", password: hashedUserPwd, phai: "Nam", diemUyTin: 100, trangThai: true, hinhAnh: "", diaChi: "24 Lý Tự Trọng, Ninh Kiều, Cần Thơ", ngaySinh: new Date("2001-03-12"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Nguyễn Ngọc", ten: "Bích", dienThoai: "0939112233", password: hashedUserPwd, phai: "Nữ", diemUyTin: 98, trangThai: true, hinhAnh: "", diaChi: "118 Mậu Thân, An Hòa, Cần Thơ", ngaySinh: new Date("2002-07-19"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Võ Thành", ten: "Đạt", dienThoai: "0907445566", password: hashedUserPwd, phai: "Nam", diemUyTin: 92, trangThai: true, hinhAnh: "", diaChi: "52 Nguyễn Văn Cừ, Bình Thủy, Cần Thơ", ngaySinh: new Date("2000-11-04"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Trần Thanh", ten: "Vy", dienThoai: "0988776655", password: hashedUserPwd, phai: "Nữ", diemUyTin: 100, trangThai: true, hinhAnh: "", diaChi: "19 Trần Hưng Đạo, Quận 1, TP.HCM", ngaySinh: new Date("2003-01-25"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Lâm Gia", ten: "Khang", dienThoai: "0971223344", password: hashedUserPwd, phai: "Nam", diemUyTin: 85, trangThai: true, hinhAnh: "", diaChi: "75 Hai Bà Trưng, TP. Long Xuyên", ngaySinh: new Date("1999-09-08"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Huỳnh Thị", ten: "Yến", dienThoai: "0945667788", password: hashedUserPwd, phai: "Nữ", diemUyTin: 100, trangThai: true, hinhAnh: "", diaChi: "41 Hùng Vương, TP. Vĩnh Long", ngaySinh: new Date("2002-12-14"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Dương Minh", ten: "Triết", dienThoai: "0963889900", password: hashedUserPwd, phai: "Nam", diemUyTin: 95, trangThai: true, hinhAnh: "", diaChi: "88 Cách Mạng Tháng 8, Cần Thơ", ngaySinh: new Date("2001-06-30"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Phan Thảo", ten: "Nhi", dienThoai: "0918334455", password: hashedUserPwd, phai: "Nữ", diemUyTin: 78, trangThai: true, hinhAnh: "", diaChi: "15 Nguyễn Trãi, Ninh Kiều, Cần Thơ", ngaySinh: new Date("2000-04-22"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Bùi Tuấn", ten: "Kiệt", dienThoai: "0922556677", password: hashedUserPwd, phai: "Nam", diemUyTin: 100, trangThai: true, hinhAnh: "", diaChi: "63 Võ Văn Tần, Quận 3, TP.HCM", ngaySinh: new Date("1998-08-17"), createdAt: new Date(), updatedAt: new Date() },
            { _id: new ObjectId(), hoLot: "Đoàn Khánh", ten: "An", dienThoai: "0903998877", password: hashedUserPwd, phai: "Nữ", diemUyTin: 45, trangThai: false, hinhAnh: "", diaChi: "27 Lê Lợi, TP. Mỹ Tho", ngaySinh: new Date("2001-02-09"), createdAt: new Date(), updatedAt: new Date() }
        ];
        await db.collection('docgia').insertMany(docGias);

        // 5. Tạo Phiếu Mượn mẫu đa dạng trạng thái + dữ liệu thống kê 60 ngày gần đây
        const today = new Date();
        const dayMs = 24 * 60 * 60 * 1000;

        const phieuMuons = [
            // Các ca mẫu rõ ràng cho tài khoản demo 0912345678 (docGias[0])
            {
                maDocGia: docGias[0]._id,
                maSach: sachs[0]._id,
                ngayMuon: null,
                hanTra: null,
                ngayTraThucTe: null,
                trangThai: 'CHO_DUYET',
                tienPhat: 0,
                daThanhToanPhat: false,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'KHONG',
                createdAt: new Date(today.getTime() - 1 * dayMs),
                updatedAt: new Date(today.getTime() - 1 * dayMs)
            },
            {
                maDocGia: docGias[0]._id,
                maSach: sachs[2]._id,
                ngayMuon: new Date(today.getTime() - 5 * dayMs),
                hanTra: new Date(today.getTime() + 9 * dayMs),
                ngayTraThucTe: null,
                trangThai: 'DANG_MUON',
                tienPhat: 0,
                daThanhToanPhat: false,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'CHO_DUYET_GIA_HAN',
                createdAt: new Date(today.getTime() - 5 * dayMs),
                updatedAt: new Date(today.getTime() - 1 * dayMs)
            },
            {
                maDocGia: docGias[0]._id,
                maSach: sachs[6]._id,
                ngayMuon: new Date(today.getTime() - 20 * dayMs),
                hanTra: new Date(today.getTime() - 6 * dayMs),
                ngayTraThucTe: new Date(today.getTime() - 4 * dayMs),
                trangThai: 'DA_TRA',
                tienPhat: 10000,
                daThanhToanPhat: true,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'KHONG',
                createdAt: new Date(today.getTime() - 20 * dayMs),
                updatedAt: new Date(today.getTime() - 4 * dayMs)
            },
            // Các ca của những độc giả khác
            {
                maDocGia: docGias[1]._id,
                maSach: sachs[3]._id,
                ngayMuon: new Date(today.getTime() - 18 * dayMs),
                hanTra: new Date(today.getTime() - 4 * dayMs),
                ngayTraThucTe: null,
                trangThai: 'DANG_MUON',
                tienPhat: 0,
                daThanhToanPhat: false,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'KHONG',
                createdAt: new Date(today.getTime() - 18 * dayMs),
                updatedAt: new Date(today.getTime() - 18 * dayMs)
            },
            {
                maDocGia: docGias[2]._id,
                maSach: sachs[4]._id,
                ngayMuon: new Date(today.getTime() - 25 * dayMs),
                hanTra: new Date(today.getTime() - 11 * dayMs),
                ngayTraThucTe: new Date(today.getTime() - 8 * dayMs),
                trangThai: 'DA_TRA',
                tienPhat: 15000,
                daThanhToanPhat: false,
                soLanGiaHan: 0,
                trangThaiGiaHan: 'KHONG',
                createdAt: new Date(today.getTime() - 25 * dayMs),
                updatedAt: new Date(today.getTime() - 8 * dayMs)
            }
        ];

        for (let i = 0; i < 40; i++) {
            const randomDocGia = docGias[Math.floor(Math.random() * 9)]._id;
            const randomSach = sachs[Math.floor(Math.random() * sachs.length)]._id;
            const daysAgo = Math.floor(Math.random() * 60) + 2;
            const ngayMuon = new Date(today.getTime() - daysAgo * dayMs);
            const hanTra = new Date(ngayMuon.getTime() + 14 * dayMs);

            const r = Math.random();
            let trangThai = 'DA_TRA';
            let ngayTraThucTe = null;
            let tienPhat = 0;
            let daThanhToanPhat = false;

            if (r < 0.18) {
                trangThai = 'CHO_DUYET';
                phieuMuons.push({
                    maDocGia: randomDocGia,
                    maSach: randomSach,
                    ngayMuon: null,
                    hanTra: null,
                    ngayTraThucTe: null,
                    trangThai,
                    tienPhat: 0,
                    daThanhToanPhat: false,
                    soLanGiaHan: 0,
                    trangThaiGiaHan: 'KHONG',
                    createdAt: new Date(today.getTime() - Math.floor(Math.random() * 3) * dayMs),
                    updatedAt: today
                });
                continue;
            } else if (r < 0.30) {
                trangThai = 'DA_HUY';
                phieuMuons.push({
                    maDocGia: randomDocGia,
                    maSach: randomSach,
                    ngayMuon: null,
                    hanTra: null,
                    ngayTraThucTe: null,
                    trangThai,
                    tienPhat: 0,
                    daThanhToanPhat: false,
                    soLanGiaHan: 0,
                    trangThaiGiaHan: 'KHONG',
                    createdAt: ngayMuon,
                    updatedAt: ngayMuon
                });
                continue;
            } else if (r < 0.80) {
                trangThai = 'DA_TRA';
                const maxReturn = Math.max(1, daysAgo - 1);
                const returnedDays = Math.floor(Math.random() * Math.min(20, maxReturn)) + 1;
                ngayTraThucTe = new Date(ngayMuon.getTime() + returnedDays * dayMs);
                if (ngayTraThucTe > hanTra) {
                    const lateDays = Math.ceil((ngayTraThucTe.getTime() - hanTra.getTime()) / dayMs);
                    tienPhat = lateDays * 5000;
                    daThanhToanPhat = Math.random() > 0.35;
                }
            } else {
                trangThai = 'DANG_MUON';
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
                createdAt: ngayMuon,
                updatedAt: ngayTraThucTe || ngayMuon
            });
        }

        await db.collection('phieumuon').insertMany(phieuMuons);

        // 6. Tạo Cấu hình hệ thống mặc định
        await db.collection('caidathethong').insertOne({
            _id: "system_settings",
            soNgayMuonToiDa: Number(process.env.SO_NGAY_MUON_TOI_DA) || 14,
            phiPhatTrenNgay: Number(process.env.PHI_PHAT_TREN_NGAY) || 5000,
            soSachMuonToiDa: Number(process.env.SO_SACH_MUON_TOI_DA) || 5,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        console.log("✅ SEED DỮ LIỆU MỚI THÀNH CÔNG!");
        console.log("👉 Admin: 0999999999 / admin123");
        console.log("👉 Độc giả: 0912345678 / 123456");
    } catch (error) {
        console.error("❌ Lỗi Seed:", error);
    } finally {
        await client.close();
        process.exit();
    }
};

seedData();
