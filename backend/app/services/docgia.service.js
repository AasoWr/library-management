const { DocGia, PhieuMuon } = require('../models');
const { ObjectId } = require('mongodb');
const ApiError = require('../api-error');
const { escapeRegex } = require('../utils/regex.util');

class DocGiaService {
    // 1. Lấy danh sách độc giả (Dành cho Admin)
    async getAll(query = {}) {
        const filter = {};
        if (query.dienThoai) {
            filter.dienThoai = { $regex: new RegExp(escapeRegex(query.dienThoai), 'i') };
        }

        // Loại bỏ trường password khi trả về
        return await DocGia.find(filter, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray();
    }

    // 2. Lấy thông tin 1 độc giả (Dành cho Admin hoặc chính Độc giả đó)
    async getById(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const docGia = await DocGia.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
        if (!docGia) throw new ApiError(404, 'Không tìm thấy độc giả!');
        return docGia;
    }

    // 3. Cập nhật hồ sơ cá nhân (Độc giả tự cập nhật)
    async updateProfile(id, data = {}) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');

        const allowedFields = ['hoLot', 'ten', 'phai', 'diaChi', 'ngaySinh', 'hinhAnh'];
        const updateData = {};
        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        }
        if (Object.keys(updateData).length === 0) {
            throw new ApiError(400, 'Không có dữ liệu hợp lệ để cập nhật!');
        }
        updateData.updatedAt = new Date();

        const updatedDocGia = await DocGia.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: updateData },
            { returnDocument: 'after', projection: { password: 0 } }
        );
        if (!updatedDocGia) throw new ApiError(404, 'Không tìm thấy độc giả!');
        return updatedDocGia;
    }

    // 4. Khóa / Mở tài khoản (Dành cho Admin)
    async updateStatus(id, trangThai) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const updatedDocGia = await DocGia.findOneAndUpdate(
            { _id: new ObjectId(id) },
            { $set: { trangThai } },
            { returnDocument: 'after', projection: { password: 0 } }
        );
        if (!updatedDocGia) throw new ApiError(404, 'Không tìm thấy độc giả!');
        return updatedDocGia;
    }

    // 5. Xóa độc giả (Dành cho Admin)
    async delete(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const docGiaId = new ObjectId(id);

        // KIỂM TRA RÀNG BUỘC TOÀN VẸN DỮ LIỆU
        // Không cho xóa nếu đang mượn sách hoặc nợ phạt
        const dangMuonSach = await PhieuMuon.findOne({
            maDocGia: docGiaId,
            trangThai: { $in: ['CHO_DUYET', 'DANG_MUON'] }
        });

        if (dangMuonSach) {
            throw new ApiError(400, 'Không thể xóa! Độc giả này đang có sách mượn chưa trả hoặc đơn chờ duyệt.');
        }

        const noPhat = await PhieuMuon.findOne({
            maDocGia: docGiaId,
            tienPhat: { $gt: 0 },
            daThanhToanPhat: false
        });

        if (noPhat) {
            throw new ApiError(400, 'Không thể xóa! Độc giả này đang nợ tiền phạt chưa thanh toán.');
        }

        const deletedDocGia = await DocGia.findOne({ _id: docGiaId });
        if (!deletedDocGia) throw new ApiError(404, 'Không tìm thấy độc giả!');

        await DocGia.deleteOne({ _id: docGiaId });
        return deletedDocGia;
    }

    async update(id, payload = {}) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const docGiaId = new ObjectId(id);

        const allowedFields = ['hoLot', 'ten', 'dienThoai', 'phai', 'diaChi', 'ngaySinh', 'hinhAnh'];
        const updateData = {};
        for (const field of allowedFields) {
            if (payload[field] !== undefined) {
                updateData[field] = payload[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            throw new ApiError(400, 'Dữ liệu cập nhật không hợp lệ!');
        }

        if (updateData.dienThoai) {
            const cleanPhone = String(updateData.dienThoai).trim();
            if (!/^[0-9]{10,11}$/.test(cleanPhone)) {
                throw new ApiError(400, 'Số điện thoại phải gồm 10 đến 11 chữ số!');
            }
            const existing = await DocGia.findOne({
                dienThoai: cleanPhone,
                _id: { $ne: docGiaId }
            });
            if (existing) {
                throw new ApiError(400, 'Số điện thoại đã được độc giả khác sử dụng!');
            }
            updateData.dienThoai = cleanPhone;
        }

        updateData.updatedAt = new Date();

        const result = await DocGia.findOneAndUpdate(
            { _id: docGiaId },
            { $set: updateData },
            { returnDocument: 'after', projection: { password: 0 } }
        );
        return result;
    }
}

module.exports = new DocGiaService();
