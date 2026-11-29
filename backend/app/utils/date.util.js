const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Trả về đối tượng Date đã dịch sang múi giờ Việt Nam (UTC+7) để đọc các thành phần UTC*
 * tương ứng với ngày/giờ thực tế tại Việt Nam, không phụ thuộc múi giờ của server.
 */
const toVNShiftedDate = (date) => new Date(new Date(date).getTime() + VN_OFFSET_MS);

const getVNDayTimestamp = (date) => {
    const d = toVNShiftedDate(date);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

const getStartOfTodayVN = () => {
    const nowVN = toVNShiftedDate(new Date());
    const utcMidnightVN = Date.UTC(nowVN.getUTCFullYear(), nowVN.getUTCMonth(), nowVN.getUTCDate());
    return new Date(utcMidnightVN - VN_OFFSET_MS);
};

const calculateDaysDifference = (date1, date2) => {
    const utc1 = getVNDayTimestamp(date1);
    const utc2 = getVNDayTimestamp(date2);
    return Math.floor((utc1 - utc2) / (1000 * 60 * 60 * 24));
};

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

module.exports = { calculateDaysDifference, addDays, getStartOfTodayVN };
