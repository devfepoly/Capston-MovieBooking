import * as Yup from 'yup';

// Regex patterns
const PHONE_REGEX = /^(0|\+84)[1-9][0-9]{8}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const FULLNAME_REGEX = /^[a-zA-ZÀ-ỹ\s]{2,50}$/;

export const addUserValidationSchema = Yup.object({
    taiKhoan: Yup.string()
        .required('Tài khoản không được để trống')
        .matches(USERNAME_REGEX, 'Tài khoản chỉ chứa chữ cái, số và dấu gạch dưới (3-20 ký tự)')
        .min(3, 'Tài khoản phải có ít nhất 3 ký tự')
        .max(20, 'Tài khoản không được vượt quá 20 ký tự')
        .trim(),

    hoTen: Yup.string()
        .required('Họ tên không được để trống')
        .matches(FULLNAME_REGEX, 'Họ tên chỉ chứa chữ cái và khoảng trắng (2-50 ký tự)')
        .min(2, 'Họ tên phải có ít nhất 2 ký tự')
        .max(50, 'Họ tên không được vượt quá 50 ký tự')
        .trim(),

    matKhau: Yup.string()
        .required('Mật khẩu không được để trống')
        .matches(
            PASSWORD_REGEX,
            'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt'
        )
        .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
        .max(100, 'Mật khẩu không được vượt quá 100 ký tự'),

    xacNhanMatKhau: Yup.string()
        .required('Vui lòng xác nhận mật khẩu')
        .oneOf([Yup.ref('matKhau')], 'Mật khẩu xác nhận không khớp'),

    email: Yup.string()
        .required('Email không được để trống')
        .email('Email không hợp lệ')
        .max(100, 'Email không được vượt quá 100 ký tự')
        .trim()
        .lowercase(),

    soDt: Yup.string()
        .required('Số điện thoại không được để trống')
        .matches(PHONE_REGEX, 'Số điện thoại không hợp lệ (VD: 0912345678 hoặc +84912345678)')
        .trim(),

    maNhom: Yup.string()
        .required('Mã nhóm không được để trống')
        .oneOf(['GP01', 'GP02', 'GP03', 'GP04', 'GP05', 'GP06', 'GP07', 'GP08', 'GP09', 'GP10'], 'Mã nhóm không hợp lệ'),

    maLoaiNguoiDung: Yup.string()
        .required('Loại người dùng không được để trống')
        .oneOf(['KhachHang', 'QuanTri'], 'Loại người dùng không hợp lệ'),
});

// Initial values
export const addUserInitialValues = {
    taiKhoan: '',
    hoTen: '',
    matKhau: '',
    xacNhanMatKhau: '',
    email: '',
    soDt: '',
    maNhom: 'GP01',
    maLoaiNguoiDung: 'KhachHang',
};
