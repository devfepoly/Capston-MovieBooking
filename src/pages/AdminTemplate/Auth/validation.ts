import * as Yup from 'yup';

// Regex patterns
const PASSWORD_MIN_LENGTH = 6;
const USERNAME_MIN_LENGTH = 3;

export const authValidationSchema = Yup.object({
    taiKhoan: Yup.string()
        .required('Tài khoản không được để trống')
        .min(USERNAME_MIN_LENGTH, `Tài khoản phải có ít nhất ${USERNAME_MIN_LENGTH} ký tự`)
        .trim(),

    matKhau: Yup.string()
        .required('Mật khẩu không được để trống')
        .min(PASSWORD_MIN_LENGTH, `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`),
});

// Initial values
export const authInitialValues = {
    taiKhoan: '',
    matKhau: '',
};
