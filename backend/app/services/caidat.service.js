const ApiError = require('../api-error');
const { CaiDatHeThong } = require('../models');

class CaiDatService {
    // Lấy cấu hình hiện tại từ cơ sở dữ liệu hoặc mặc định từ biến môi trường
    async getSettings() {
        let settings = await CaiDatHeThong.findOne({ _id: "system_settings" });
        if (!settings) {
            // Nếu chưa có, tạo cấu hình mặc định từ env hoặc giá trị chuẩn
            settings = {
                _id: "system_settings",
                soNgayMuonToiDa: Number(process.env.SO_NGAY_MUON_TOI_DA) || 14,
                phiPhatTrenNgay: Number(process.env.PHI_PHAT_TREN_NGAY) || 5000,
                soSachMuonToiDa: Number(process.env.SO_SACH_MUON_TOI_DA) || 5,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            await CaiDatHeThong.insertOne(settings);
        }
        return {
            soNgayMuonToiDa: settings.soNgayMuonToiDa,
            phiPhatTrenNgay: settings.phiPhatTrenNgay,
            soSachMuonToiDa: settings.soSachMuonToiDa
        };
    }

    // Cập nhật cấu hình
    async updateSettings(data) {
        const updateData = {};
        if (data.soNgayMuonToiDa !== undefined) {
            const val = Number(data.soNgayMuonToiDa);
            if (isNaN(val) || val <= 0) {
                throw new ApiError(400, "Số ngày mượn tối đa phải là số dương!");
            }
            updateData.soNgayMuonToiDa = val;
        }
        if (data.phiPhatTrenNgay !== undefined) {
            const val = Number(data.phiPhatTrenNgay);
            if (isNaN(val) || val < 0) {
                throw new ApiError(400, "Phí phạt trên ngày không được là số âm!");
            }
            updateData.phiPhatTrenNgay = val;
        }
        if (data.soSachMuonToiDa !== undefined) {
            const val = Number(data.soSachMuonToiDa);
            if (isNaN(val) || val <= 0) {
                throw new ApiError(400, "Số sách mượn tối đa phải là số dương!");
            }
            updateData.soSachMuonToiDa = val;
        }

        if (Object.keys(updateData).length === 0) {
            throw new ApiError(400, "Không có dữ liệu hợp lệ để cập nhật!");
        }

        updateData.updatedAt = new Date();

        await CaiDatHeThong.updateOne(
            { _id: "system_settings" },
            { $set: updateData },
            { upsert: true }
        );

        return this.getSettings();
    }
}

module.exports = new CaiDatService();