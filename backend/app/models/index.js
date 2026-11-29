const connectDB = require('../config/db');

const createCollectionProxy = (collectionName) => {
    return new Proxy({}, {
        get(target, prop, receiver) {
            // Lấy collection thực tế từ kết nối DB hiện tại
            const collection = connectDB.getDb().collection(collectionName);
            const value = collection[prop];
            if (typeof value === 'function') {
                return value.bind(collection);
            }
            return value;
        }
    });
};

module.exports = {
    NhanVien: createCollectionProxy('nhanvien'),
    DocGia: createCollectionProxy('docgia'),
    NhaXuatBan: createCollectionProxy('nhaxuatban'),
    Sach: createCollectionProxy('sach'),
    PhieuMuon: createCollectionProxy('phieumuon'),
    CaiDatHeThong: createCollectionProxy('caidathethong')
};
