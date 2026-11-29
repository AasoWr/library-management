const express = require('express');
const { upload, uploadDir } = require('../middleware/upload.middleware');
const authMiddleware = require('../middleware/auth.middleware');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Route upload 1 ảnh
router.post('/', authMiddleware.verifyToken, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ success: false, message: 'File ảnh vượt quá giới hạn 5MB!' });
            }
            return res.status(400).json({ success: false, message: err.message || 'Lỗi khi tải file lên!' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Vui lòng chọn một tệp ảnh!' });
        }

        // Tạo tên file ngẫu nhiên và phần mở rộng an toàn theo MIME type
        const mimeExtMap = {
            'image/jpeg': '.jpg',
            'image/jpg': '.jpg',
            'image/png': '.png',
            'image/gif': '.gif',
            'image/webp': '.webp'
        };
        const safeExt = mimeExtMap[req.file.mimetype] || '.jpg';
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const filename = uniqueSuffix + safeExt;
        const fullPath = path.join(uploadDir, filename);

        // Ghi buffer từ memory ra file trên disk
        try {
            fs.writeFileSync(fullPath, req.file.buffer);
            const imagePath = `/uploads/${filename}`;
            return res.status(200).json({
                success: true,
                message: 'Tải ảnh lên thành công!',
                data: { imageUrl: imagePath }
            });
        } catch (writeErr) {
            console.error("Lỗi khi ghi file ảnh:", writeErr);
            return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi lưu file ảnh!' });
        }
    });
});

module.exports = router;

