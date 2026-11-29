const { PhieuMuon, Sach, DocGia } = require('../models');
const { ObjectId } = require('mongodb');
const ApiError = require('../api-error');
const { calculateDaysDifference, addDays, getStartOfTodayVN } = require('../utils/date.util');
const caiDatService = require('./caidat.service');

const populatePhieuMuons = async (phieus) => {
    if (!phieus || phieus.length === 0) return phieus;
    
    const sachIds = phieus.map(p => p.maSach).filter(Boolean);
    const uniqueSachIds = [...new Set(sachIds.map(id => id.toString()))].map(id => new ObjectId(id));
    const sachList = await Sach.find({ _id: { $in: uniqueSachIds } }).toArray();
    const sachMap = sachList.reduce((acc, s) => {
        acc[s._id.toString()] = { _id: s._id, tenSach: s.tenSach, hinhAnh: s.hinhAnh, tacGia: s.tacGia };
        return acc;
    }, {});

    const docGiaIds = phieus.map(p => p.maDocGia).filter(Boolean);
    const uniqueDocGiaIds = [...new Set(docGiaIds.map(id => id.toString()))].map(id => new ObjectId(id));
    const docGiaList = await DocGia.find({ _id: { $in: uniqueDocGiaIds } }).toArray();
    const docGiaMap = docGiaList.reduce((acc, dg) => {
        acc[dg._id.toString()] = { _id: dg._id, hoLot: dg.hoLot, ten: dg.ten, dienThoai: dg.dienThoai, diemUyTin: dg.diemUyTin };
        return acc;
    }, {});

    for (const p of phieus) {
        if (p.maSach) p.maSach = sachMap[p.maSach.toString()] || null;
        if (p.maDocGia) p.maDocGia = docGiaMap[p.maDocGia.toString()] || null;
    }
    return phieus;
};

class PhieuMuonService {
    // 1. Độc giả gửi yêu cầu mượn sách
    async createRequest(maDocGia, dsMaSach) {
        if (!ObjectId.isValid(maDocGia)) {
            throw new ApiError(400, 'ID độc giả không hợp lệ!');
        }
        const docGiaId = new ObjectId(maDocGia);

        const docGia = await DocGia.findOne({ _id: docGiaId });
        if (!docGia || !docGia.trangThai) {
            throw new ApiError(403, 'Tài khoản của bạn đã bị khóa hoặc không tồn tại!');
        }

        // --- GIẢI QUYẾT VẤN ĐỀ 2: ĐIỂM UY TÍN ---
        if (docGia.diemUyTin < 50) {
            throw new ApiError(403, `Điểm uy tín của bạn quá thấp (${docGia.diemUyTin}/100). Tài khoản bị tạm khóa quyền mượn!`);
        }

        const noPhat = await PhieuMuon.findOne({ 
            maDocGia: docGiaId, 
            tienPhat: { $gt: 0 }, 
            daThanhToanPhat: false 
        });
        if (noPhat) {
            throw new ApiError(403, 'Bạn đang có khoản phạt chưa thanh toán. Không thể mượn thêm!');
        }

        // --- GIẢI QUYẾT VẤN ĐỀ 3: CHẶN MƯỢN KHI ĐANG CÓ SÁCH TRỄ HẠN ---
        const sachTreHan = await PhieuMuon.findOne({
            maDocGia: docGiaId,
            trangThai: 'DANG_MUON',
            hanTra: { $lt: getStartOfTodayVN() } // Trễ hạn theo ngày Việt Nam (UTC+7)
        });
        if (sachTreHan) {
            throw new ApiError(403, 'TÀI KHOẢN BỊ KHÓA: Bạn đang có sách mượn quá hạn chưa trả. Vui lòng trả sách trước!');
        }

        const settings = await caiDatService.getSettings();
        const soSachMuonToiDa = settings.soSachMuonToiDa;

        const dangMuon = await PhieuMuon.countDocuments({
            maDocGia: docGiaId,
            trangThai: { $in: ['CHO_DUYET', 'DANG_MUON'] }
        });

        if (dangMuon + dsMaSach.length > soSachMuonToiDa) {
            throw new ApiError(400, `Bạn chỉ được mượn tối đa ${soSachMuonToiDa} quyển sách cùng lúc!`);
        }

        // Kiểm tra hợp lệ toàn bộ danh sách sách trước khi chèn vào DB
        const requestedCounts = {};
        for (const maSach of dsMaSach) {
            if (!ObjectId.isValid(maSach)) {
                throw new ApiError(400, 'Mã sách không hợp lệ!');
            }
            const key = String(maSach);
            requestedCounts[key] = (requestedCounts[key] || 0) + 1;
        }

        const uniqueBookIds = Object.keys(requestedCounts).map(id => new ObjectId(id));
        const sachList = await Sach.find({ _id: { $in: uniqueBookIds } }).toArray();
        const sachMap = new Map(sachList.map(s => [s._id.toString(), s]));

        for (const [bookId, qty] of Object.entries(requestedCounts)) {
            const sach = sachMap.get(bookId);
            if (!sach || !sach.trangThai) {
                throw new ApiError(404, 'Sách không tồn tại hoặc đã bị ẩn!');
            }
            if (sach.soQuyenHienTai < qty) {
                throw new ApiError(400, `Sách '${sach.tenSach}' chỉ còn ${sach.soQuyenHienTai} cuốn trong kho!`);
            }
        }

        const now = new Date();
        const docsToInsert = dsMaSach.map(maSach => ({
            maDocGia: docGiaId,
            maSach: new ObjectId(maSach),
            trangThai: 'CHO_DUYET',
            tienPhat: 0,
            daThanhToanPhat: false,
            soLanGiaHan: 0,
            trangThaiGiaHan: 'KHONG',
            createdAt: now,
            updatedAt: now
        }));

        const insertRes = await PhieuMuon.insertMany(docsToInsert);
        const insertedIds = Object.values(insertRes.insertedIds);
        return await PhieuMuon.find({ _id: { $in: insertedIds } }).toArray();
    }

    // 2. Admin duyệt mượn
    async approve(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieuId = new ObjectId(id);
        const phieu = await PhieuMuon.findOne({ _id: phieuId });
        if (!phieu || phieu.trangThai !== 'CHO_DUYET') {
            throw new ApiError(400, 'Phiếu mượn không tồn tại hoặc không ở trạng thái Chờ duyệt!');
        }

        const sach = await Sach.findOne({ _id: phieu.maSach });
        if (!sach || !sach.trangThai) {
            throw new ApiError(404, 'Sách không tồn tại hoặc đã bị ẩn!');
        }

        const settings = await caiDatService.getSettings();
        const soNgayMuonToiDa = settings.soNgayMuonToiDa;

        // Trừ số lượng sách có điều kiện (chống âm kho khi thao tác đồng thời)
        const decResult = await Sach.findOneAndUpdate(
            { _id: sach._id, soQuyenHienTai: { $gt: 0 } },
            { $inc: { soQuyenHienTai: -1 }, $set: { updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        if (!decResult) {
            throw new ApiError(400, 'Sách này hiện đã hết trong kho, không thể duyệt!');
        }

        // Cập nhật phiếu theo điều kiện atomic trangThai: 'CHO_DUYET'
        const ngayMuon = new Date();
        const hanTra = addDays(ngayMuon, soNgayMuonToiDa);

        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id, trangThai: 'CHO_DUYET' },
            { 
                $set: { 
                    trangThai: 'DANG_MUON',
                    ngayMuon,
                    hanTra,
                    updatedAt: new Date()
                } 
            },
            { returnDocument: 'after' }
        );

        if (!updatedPhieu) {
            // Hoàn lại kho nếu phiếu vừa bị xử lý ở request khác
            await Sach.updateOne(
                { _id: sach._id },
                { $inc: { soQuyenHienTai: 1 }, $set: { updatedAt: new Date() } }
            );
            throw new ApiError(400, 'Phiếu mượn đã được xử lý trước đó!');
        }

        return updatedPhieu;
    }

    // 3. Admin hủy yêu cầu (Từ chối)
    async reject(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieu = await PhieuMuon.findOne({ _id: new ObjectId(id) });
        if (!phieu || phieu.trangThai !== 'CHO_DUYET') {
            throw new ApiError(400, 'Chỉ có thể hủy phiếu đang ở trạng thái Chờ duyệt!');
        }
        
        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id },
            { $set: { trangThai: 'DA_HUY', updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        return updatedPhieu;
    }

    // 4. Admin xác nhận trả sách
    async returnBook(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieuId = new ObjectId(id);
        const phieu = await PhieuMuon.findOne({ _id: phieuId });
        if (!phieu || phieu.trangThai !== 'DANG_MUON') {
            throw new ApiError(400, 'Phiếu mượn không hợp lệ hoặc sách đã được trả!');
        }

        const settings = await caiDatService.getSettings();
        const phiPhatTrenNgay = settings.phiPhatTrenNgay;
        const ngayTraThucTe = new Date();

        // Tính ngày trễ
        const soNgayTre = calculateDaysDifference(ngayTraThucTe, phieu.hanTra);
        let tienPhat = 0;
        if (soNgayTre > 0) {
            tienPhat = soNgayTre * phiPhatTrenNgay;
        }

        // Chuyển trạng thái phiếu atomic trước khi cộng kho / cập nhật điểm uy tín
        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id, trangThai: 'DANG_MUON' },
            { 
                $set: { 
                    trangThai: 'DA_TRA',
                    ngayTraThucTe,
                    tienPhat,
                    updatedAt: new Date()
                } 
            },
            { returnDocument: 'after' }
        );

        if (!updatedPhieu) {
            throw new ApiError(400, 'Phiếu mượn đã được xác nhận trả trước đó!');
        }

        const docGia = await DocGia.findOne({ _id: phieu.maDocGia });
        if (docGia) {
            let diemMoi = Number(docGia.diemUyTin ?? 100);
            if (soNgayTre > 0) {
                diemMoi -= 5;
            } else {
                diemMoi += 2;
            }
            if (diemMoi < 0) diemMoi = 0;
            if (diemMoi > 100) diemMoi = 100;

            await DocGia.updateOne({ _id: docGia._id }, { $set: { diemUyTin: diemMoi } });
        }

        // Hoàn lại sách vào kho
        await Sach.updateOne(
            { _id: phieu.maSach }, 
            { $inc: { soQuyenHienTai: 1 }, $set: { updatedAt: new Date() } }
        );

        return updatedPhieu;
    }

    // 5. Admin xác nhận đã thu tiền phạt
    async payFine(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieu = await PhieuMuon.findOne({ _id: new ObjectId(id) });
        if (!phieu || phieu.tienPhat <= 0) throw new ApiError(400, 'Phiếu này không có tiền phạt!');
        if (phieu.daThanhToanPhat) throw new ApiError(400, 'Tiền phạt này đã được thanh toán trước đó!');

        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id },
            { $set: { daThanhToanPhat: true, updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        return updatedPhieu;
    }

    // 6. Xem danh sách phiếu mượn
    async getAll(query, userRole, userId) {
        const filter = {};

        // Nếu là Độc giả, chỉ được xem phiếu của chính mình
        if (userRole === 'user') {
            filter.maDocGia = new ObjectId(userId);
        }

        if (query.trangThai) filter.trangThai = query.trangThai;

        const phieusRaw = await PhieuMuon.find(filter)
            .sort({ createdAt: -1 })
            .toArray();

        return await populatePhieuMuons(phieusRaw);
    }

    // 7. Độc giả GỬI YÊU CẦU gia hạn sách
    async requestExtension(id, maDocGia) {
        if (!ObjectId.isValid(id) || !ObjectId.isValid(maDocGia)) {
            throw new ApiError(400, 'ID không hợp lệ!');
        }
        const phieu = await PhieuMuon.findOne({ _id: new ObjectId(id), maDocGia: new ObjectId(maDocGia) });
        if (!phieu) throw new ApiError(404, 'Không tìm thấy phiếu mượn!');

        if (phieu.trangThai !== 'DANG_MUON') {
            throw new ApiError(400, 'Chỉ có thể gia hạn sách đang mượn!');
        }
        if (calculateDaysDifference(new Date(), phieu.hanTra) > 0) {
            throw new ApiError(400, 'Sách đã trễ hạn, không thể gia hạn! Vui lòng đem sách đến thư viện trả và nộp phạt.');
        }
        if (phieu.soLanGiaHan >= 1 || phieu.trangThaiGiaHan !== 'KHONG') {
            throw new ApiError(400, 'Bạn đã gia hạn hoặc đang chờ duyệt gia hạn cuốn sách này rồi!');
        }

        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id },
            { $set: { trangThaiGiaHan: 'CHO_DUYET_GIA_HAN', updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        return updatedPhieu;
    }

    // 8. Admin DUYỆT yêu cầu gia hạn
    async approveExtension(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieu = await PhieuMuon.findOne({ _id: new ObjectId(id) });
        if (!phieu || phieu.trangThaiGiaHan !== 'CHO_DUYET_GIA_HAN') {
            throw new ApiError(400, 'Phiếu mượn không có yêu cầu gia hạn nào đang chờ duyệt!');
        }

        const settings = await caiDatService.getSettings();
        const soNgayMuonToiDa = settings.soNgayMuonToiDa;
        const newHanTra = addDays(phieu.hanTra, soNgayMuonToiDa);

        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id },
            { 
                $set: { 
                    hanTra: newHanTra,
                    soLanGiaHan: phieu.soLanGiaHan + 1,
                    trangThaiGiaHan: 'DA_GIA_HAN',
                    updatedAt: new Date()
                } 
            },
            { returnDocument: 'after' }
        );
        return updatedPhieu;
    }

    // 9. Admin TỪ CHỐI yêu cầu gia hạn
    async rejectExtension(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const phieu = await PhieuMuon.findOne({ _id: new ObjectId(id) });
        if (!phieu || phieu.trangThaiGiaHan !== 'CHO_DUYET_GIA_HAN') {
            throw new ApiError(400, 'Phiếu mượn không có yêu cầu gia hạn nào đang chờ duyệt!');
        }

        const updatedPhieu = await PhieuMuon.findOneAndUpdate(
            { _id: phieu._id },
            { $set: { trangThaiGiaHan: 'TU_CHOI_GIA_HAN', updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        return updatedPhieu;
    }
}

module.exports = new PhieuMuonService();