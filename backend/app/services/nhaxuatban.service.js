const { NhaXuatBan, Sach } = require('../models');
const { ObjectId } = require('mongodb');
const ApiError = require('../api-error');
const { escapeRegex } = require('../utils/regex.util');

class NhaXuatBanService {
    // 1. Thêm mới NXB
    async create(data) {
        const tenNXB = String(data.tenNXB || '').trim();
        const diaChi = data.diaChi ? String(data.diaChi).trim() : '';

        if (!tenNXB) {
            throw new ApiError(400, 'Tên NXB không được để trống!');
        }

        const existingNXB = await NhaXuatBan.findOne({
            tenNXB: new RegExp(`^${escapeRegex(tenNXB)}$`, 'i')
        });
        if (existingNXB) {
            throw new ApiError(400, 'Tên Nhà xuất bản đã tồn tại!');
        }

        const result = await NhaXuatBan.insertOne({
            tenNXB,
            diaChi,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return await NhaXuatBan.findOne({ _id: result.insertedId });
    }

    // 2. Lấy danh sách NXB
    async getAll() {
        return await NhaXuatBan.find().sort({ createdAt: -1 }).toArray();
    }

    // 3. Cập nhật NXB
    async update(id, data) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const nxbId = new ObjectId(id);

        const updateData = {};
        if (data.tenNXB !== undefined) {
            const cleanName = String(data.tenNXB).trim();
            if (!cleanName) {
                throw new ApiError(400, 'Tên Nhà xuất bản không được để trống!');
            }
            const duplicate = await NhaXuatBan.findOne({
                tenNXB: new RegExp(`^${escapeRegex(cleanName)}$`, 'i'),
                _id: { $ne: nxbId }
            });
            if (duplicate) {
                throw new ApiError(400, 'Tên Nhà xuất bản đã tồn tại!');
            }
            updateData.tenNXB = cleanName;
        }
        if (data.diaChi !== undefined) {
            updateData.diaChi = String(data.diaChi || '').trim();
        }
        if (Object.keys(updateData).length === 0) {
            throw new ApiError(400, 'Không có dữ liệu hợp lệ để cập nhật!');
        }

        updateData.updatedAt = new Date();
        const updatedNXB = await NhaXuatBan.findOneAndUpdate(
            { _id: nxbId },
            { $set: updateData },
            { returnDocument: 'after' }
        );
        if (!updatedNXB) {
            throw new ApiError(404, 'Không tìm thấy Nhà xuất bản!');
        }
        return updatedNXB;
    }

    // 4. Xóa NXB (Kiểm tra ràng buộc với Sách)
    async delete(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const nxbId = new ObjectId(id);

        // Kiểm tra xem có sách nào thuộc NXB này không
        const sachLienKet = await Sach.findOne({ maNXB: nxbId });
        if (sachLienKet) {
            throw new ApiError(400, 'Không thể xóa! Đang có sách thuộc Nhà xuất bản này.');
        }

        const deletedNXB = await NhaXuatBan.findOne({ _id: nxbId });
        if (!deletedNXB) {
            throw new ApiError(404, 'Không tìm thấy Nhà xuất bản!');
        }
        await NhaXuatBan.deleteOne({ _id: nxbId });
        return deletedNXB;
    }
}

module.exports = new NhaXuatBanService();
