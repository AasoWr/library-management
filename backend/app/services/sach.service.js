const { Sach, NhaXuatBan } = require("../models");
const { ObjectId } = require('mongodb');
const ApiError = require('../api-error');
const { escapeRegex } = require('../utils/regex.util');

const populatePublisher = async (book) => {
    if (!book) return null;
    if (book.maNXB) {
        const publisherId = typeof book.maNXB === 'string' ? new ObjectId(book.maNXB) : book.maNXB;
        const publisher = await NhaXuatBan.findOne({ _id: publisherId });
        book.maNXB = publisher ? { _id: publisher._id, tenNXB: publisher.tenNXB } : null;
    }
    return book;
};

const populatePublishers = async (books) => {
    if (!books || books.length === 0) return books;
    const nxbIds = books.map(b => b.maNXB).filter(Boolean);
    const uniqueNxbIds = [...new Set(nxbIds.map(id => id.toString()))].map(id => new ObjectId(id));
    const publishers = await NhaXuatBan.find({ _id: { $in: uniqueNxbIds } }).toArray();
    const publisherMap = publishers.reduce((acc, nxb) => {
        acc[nxb._id.toString()] = { _id: nxb._id, tenNXB: nxb.tenNXB };
        return acc;
    }, {});
    
    for (const book of books) {
        if (book.maNXB) {
            book.maNXB = publisherMap[book.maNXB.toString()] || null;
        }
    }
    return books;
};

class SachService {
    async create(data) {
        const soQuyen = Number(data.soQuyen);
        if (!data.tenSach || !data.tacGia || isNaN(soQuyen) || soQuyen < 1) {
            throw new ApiError(400, 'Vui lòng cung cấp tên sách, tác giả và số quyển hợp lệ (>= 1)!');
        }

        let maNXB = null;
        if (data.maNXB) {
            if (!ObjectId.isValid(data.maNXB)) {
                throw new ApiError(400, 'Mã Nhà xuất bản không hợp lệ!');
            }
            maNXB = new ObjectId(data.maNXB);
        }

        const newBook = {
            tenSach: String(data.tenSach).trim(),
            tacGia: String(data.tacGia).trim(),
            maNXB,
            namXuatBan: data.namXuatBan ? Number(data.namXuatBan) : null,
            donGia: data.donGia ? Number(data.donGia) : 0,
            soQuyen,
            soQuyenHienTai: soQuyen,
            hinhAnh: data.hinhAnh || '',
            trangThai: data.trangThai !== undefined ? Boolean(data.trangThai) : true,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await Sach.insertOne(newBook);
        const newSach = await Sach.findOne({ _id: result.insertedId });
        return await populatePublisher(newSach);
    }

    async getById(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const sach = await Sach.findOne({ _id: new ObjectId(id) });
        if (!sach || !sach.trangThai) {
            throw new ApiError(404, 'Không tìm thấy sách!');
        }
        return await populatePublisher(sach);
    }

    async update(id, data) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const sachId = new ObjectId(id);
        const sachCu = await Sach.findOne({ _id: sachId });
        if (!sachCu) throw new ApiError(404, 'Không tìm thấy sách!');

        const allowedFields = ['tenSach', 'tacGia', 'maNXB', 'namXuatBan', 'donGia', 'soQuyen', 'hinhAnh', 'trangThai'];
        const updateData = {};
        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        }

        if (updateData.soQuyen !== undefined) {
            updateData.soQuyen = Number(updateData.soQuyen);
            if (isNaN(updateData.soQuyen) || updateData.soQuyen < 1) {
                throw new ApiError(400, 'Tổng số quyển phải lớn hơn 0!');
            }
        }

        // Nếu Admin thay đổi tổng số quyển
        if (updateData.soQuyen !== undefined && updateData.soQuyen !== sachCu.soQuyen) {
            const chenhLech = updateData.soQuyen - sachCu.soQuyen;
            updateData.soQuyenHienTai = sachCu.soQuyenHienTai + chenhLech;
            if (updateData.soQuyenHienTai < 0) {
                throw new ApiError(400, 'Số lượng sách cập nhật không hợp lệ (Số quyển hiện tại bị âm)!');
            }
        }

        // Chuyển maNXB về ObjectId một cách an toàn (hỗ trợ string, ObjectId, hoặc object { _id })
        if (updateData.maNXB !== undefined && updateData.maNXB !== null && updateData.maNXB !== '') {
            let nxbId = updateData.maNXB;
            if (typeof nxbId === 'object' && nxbId !== null) {
                nxbId = nxbId._id ? nxbId._id.toString() : nxbId.toString();
            }
            if (ObjectId.isValid(nxbId)) {
                updateData.maNXB = new ObjectId(nxbId);
            } else {
                delete updateData.maNXB;
            }
        } else {
            delete updateData.maNXB;
        }

        if (updateData.namXuatBan !== undefined) {
            updateData.namXuatBan = updateData.namXuatBan ? Number(updateData.namXuatBan) : null;
        }
        if (updateData.donGia !== undefined) {
            updateData.donGia = Number(updateData.donGia) || 0;
        }
        updateData.updatedAt = new Date();

        const updatedSach = await Sach.findOneAndUpdate(
            { _id: sachId },
            { $set: updateData },
            { returnDocument: 'after' }
        );

        return await populatePublisher(updatedSach);
    }

    async delete(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const sachId = new ObjectId(id);
        // Xóa mềm: Đổi trạng thái thành false thay vì xóa hẳn khỏi DB
        const deletedSach = await Sach.findOneAndUpdate(
            { _id: sachId },
            { $set: { trangThai: false, updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        if (!deletedSach) {
            throw new ApiError(404, 'Không tìm thấy sách!');
        }
        return deletedSach;
    }

    async findAll(query = {}) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { trangThai: true }; 

        if (query.search && query.search.trim() !== "") {
            const safeSearch = escapeRegex(query.search.trim());
            filter.$or = [
                { tenSach: { $regex: safeSearch, $options: 'i' } },
                { tacGia: { $regex: safeSearch, $options: 'i' } }
            ];
        }
        if (query.maNXB && query.maNXB !== "" && query.maNXB !== "undefined") {
            if (!ObjectId.isValid(query.maNXB)) {
                throw new ApiError(400, 'Mã Nhà xuất bản không hợp lệ!');
            }
            filter.maNXB = new ObjectId(query.maNXB);
        }

        const booksCursor = Sach.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const [booksRaw, total] = await Promise.all([
            booksCursor.toArray(),
            Sach.countDocuments(filter)
        ]);

        const books = await populatePublishers(booksRaw);

        return { books: books || [], totalPages: Math.ceil(total / limit) || 1, currentPage: page, totalItems: total || 0 };
    }
    
    async findById(id) {
        if (!ObjectId.isValid(id)) throw new ApiError(400, 'ID không hợp lệ!');
        const sach = await Sach.findOne({ _id: new ObjectId(id), trangThai: true });
        return await populatePublisher(sach);
    }
}

module.exports = new SachService();