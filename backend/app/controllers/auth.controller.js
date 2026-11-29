const authService = require('../services/auth.service');
const ApiError = require('../api-error');
const { DocGia, NhanVien } = require('../models');
const { ObjectId } = require('mongodb');
const bcrypt = require('bcrypt');

exports.register = async (req, res, next) => {
    try {
        const newUser = await authService.registerDocGia(req.body);
        return res.status(201).json({
            success: true,
            message: 'Đăng ký tài khoản thành công!',
            data: newUser
        });
    } catch (error) {
        return next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { dienThoai, password, role } = req.body;

        if (!dienThoai || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp đủ số điện thoại, mật khẩu và quyền (role)!"
            });
        }

        const result = await authService.login(dienThoai, password, role);

        return res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công!',
            data: {
                token: result.token,   
                user: result.user      
            }
        });
    } catch (error) {
        return next(error);
    }
};

// Lấy thông tin người dùng hiện tại từ token
exports.getMe = async (req, res, next) => {
    try {
        const { id, role } = req.user;
        let userData;

        if (!ObjectId.isValid(id)) {
            return next(new ApiError(400, "ID không hợp lệ."));
        }

        if (role === 'admin' || role === 'nhanvien') {
            userData = await NhanVien.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
        } else {
            userData = await DocGia.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
        }

        if (!userData) {
            return next(new ApiError(401, "Tài khoản không còn tồn tại. Vui lòng đăng nhập lại."));
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin thành công",
            data: { ...userData, role }
        });
    } catch (error) {
        return next(new ApiError(500, "Lỗi khi lấy thông tin cá nhân"));
    }
};

// Người dùng tự cập nhật thông tin
exports.updateMe = async (req, res, next) => {
    try {
        const { id, role } = req.user;
        const body = req.body || {};

        if (!ObjectId.isValid(id)) {
            return next(new ApiError(400, "ID không hợp lệ."));
        }

        const isStaff = role === 'admin' || role === 'nhanvien';
        const allowedFields = isStaff
            ? ['hoTenNV', 'soDienThoai', 'diaChi', 'chucVu', 'hinhAnh']
            : ['hoLot', 'ten', 'phai', 'diaChi', 'ngaySinh', 'hinhAnh'];

        const updateData = {};
        for (const field of allowedFields) {
            if (body[field] !== undefined) {
                updateData[field] = body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return next(new ApiError(400, "Không có dữ liệu hợp lệ để cập nhật."));
        }

        updateData.updatedAt = new Date();

        let updatedUser;
        if (isStaff) {
            if (updateData.soDienThoai) {
                const existingStaff = await NhanVien.findOne({
                    soDienThoai: updateData.soDienThoai,
                    _id: { $ne: new ObjectId(id) }
                });
                if (existingStaff) {
                    return next(new ApiError(400, "Số điện thoại đã được sử dụng bởi nhân viên khác."));
                }
            }
            updatedUser = await NhanVien.findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $set: updateData },
                { returnDocument: 'after', projection: { password: 0 } }
            );
        } else {
            updatedUser = await DocGia.findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $set: updateData },
                { returnDocument: 'after', projection: { password: 0 } }
            );
        }

        if (!updatedUser) {
            return next(new ApiError(404, "Không tìm thấy tài khoản."));
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật thông tin thành công",
            data: { ...updatedUser, role }
        });
    } catch (error) {
        return next(new ApiError(500, "Lỗi khi cập nhật thông tin"));
    }
};

exports.changePassword = async (req, res, next) => {
    try {
        const { id, role } = req.user;
        const { oldPassword, newPassword } = req.body;

        if (!ObjectId.isValid(id)) {
            return next(new ApiError(400, "ID không hợp lệ."));
        }

        if (!oldPassword || !newPassword) {
            return next(new ApiError(400, "Vui lòng nhập đầy đủ mật khẩu cũ và mới."));
        }

        // 1. Tìm User (Admin hoặc Độc giả)
        let user;
        if (role === 'admin' || role === 'nhanvien') {
            user = await NhanVien.findOne({ _id: new ObjectId(id) });
        } else {
            user = await DocGia.findOne({ _id: new ObjectId(id) });
        }

        if (!user) return next(new ApiError(401, "Tài khoản không còn tồn tại. Vui lòng đăng nhập lại."));

        // 2. Kiểm tra mật khẩu cũ
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return next(new ApiError(400, "Mật khẩu cũ không chính xác."));
        }

        // 3. Mã hóa và lưu mật khẩu mới
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        if (role === 'admin' || role === 'nhanvien') {
            await NhanVien.updateOne({ _id: user._id }, { $set: { password: hashedNewPassword } });
        } else {
            await DocGia.updateOne({ _id: user._id }, { $set: { password: hashedNewPassword } });
        }

        return res.status(200).json({
            success: true,
            message: "Đổi mật khẩu thành công!"
        });
    } catch (error) {
        return next(new ApiError(500, "Lỗi khi đổi mật khẩu"));
    }
};