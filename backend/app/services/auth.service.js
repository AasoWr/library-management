const bcrypt = require('bcrypt');
const { DocGia, NhanVien } = require('../models');
const { generateToken } = require('../utils/jwt.util');
const ApiError = require('../api-error');

class AuthService {
    // Đăng ký cho Độc Giả
    async registerDocGia(data) {
        const { hoLot, ten, phai, dienThoai, password, diaChi, ngaySinh } = data || {};

        if (!hoLot || !ten || !dienThoai || !password || typeof password !== 'string') {
            throw new ApiError(400, 'Vui lòng nhập đầy đủ họ lót, tên, số điện thoại và mật khẩu!');
        }

        const cleanPhone = String(dienThoai).trim();
        if (!/^[0-9]{10,11}$/.test(cleanPhone)) {
            throw new ApiError(400, 'Số điện thoại phải gồm 10 đến 11 chữ số!');
        }
        if (password.length < 6) {
            throw new ApiError(400, 'Mật khẩu phải có ít nhất 6 ký tự!');
        }

        // 1. Kiểm tra SĐT đã tồn tại chưa
        const existingUser = await DocGia.findOne({ dienThoai: cleanPhone });
        if (existingUser) {
            throw new ApiError(400, 'Số điện thoại đã được đăng ký!');
        }

        // 2. Mã hóa mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Tạo độc giả mới
        const result = await DocGia.insertOne({
            hoLot: String(hoLot).trim(),
            ten: String(ten).trim(),
            phai: phai || 'Nam',
            dienThoai: cleanPhone,
            diaChi: diaChi ? String(diaChi).trim() : '',
            ngaySinh: ngaySinh || '',
            diemUyTin: 100,
            trangThai: true,
            hinhAnh: "",
            password: hashedPassword,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        // 4. Loại bỏ password trước khi trả về
        const userResponse = await DocGia.findOne({ _id: result.insertedId });
        if (userResponse) {
            delete userResponse.password;
            userResponse.role = 'user';
        }

        return userResponse;
    }

    // Đăng nhập chung cho Độc Giả và Nhân Viên
    async login(dienThoai, password, role) {
        if (!['user', 'admin'].includes(role)) {
            throw new ApiError(400, 'Vai trò đăng nhập không hợp lệ!');
        }

        let user = null;
        const cleanPhone = String(dienThoai).trim();

        // 1. Tìm user theo role
        if (role === 'admin') {
            user = await NhanVien.findOne({ soDienThoai: cleanPhone });
        } else {
            user = await DocGia.findOne({ dienThoai: cleanPhone });
        }

        if (!user) {
            throw new ApiError(404, 'Tài khoản không tồn tại!');
        }

        // 2. Kiểm tra tài khoản Độc giả có bị khóa không
        if (role === 'user' && user.trangThai === false) {
            throw new ApiError(403, 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ thủ thư!');
        }

        // 3. Kiểm tra mật khẩu
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new ApiError(401, 'Mật khẩu không chính xác!');
        }

        // 4. Tạo JWT Token
        const payload = {
            id: user._id.toString(),
            role: role
        };
        const token = generateToken(payload);

        // 5. Chuẩn bị dữ liệu trả về (Copy plain object và delete password)
        const userResponse = { ...user, role: role };
        delete userResponse.password;

        return { user: userResponse, token };
    }
}

module.exports = new AuthService();