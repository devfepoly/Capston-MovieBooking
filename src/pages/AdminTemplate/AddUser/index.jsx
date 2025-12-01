import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import { fetchAddUser, resetAddUserState } from './slice';
import { addUserValidationSchema, addUserInitialValues } from './validation';

export default function AddUser() {
  const dispatch = useDispatch();
  const { loading, error, data } = useSelector((state) => state.addUser);

  const formik = useFormik({
    initialValues: addUserInitialValues,
    validationSchema: addUserValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, { resetForm }) => {
      try {
        // Remove xacNhanMatKhau before sending to API
        // eslint-disable-next-line no-unused-vars
        const { xacNhanMatKhau, ...userData } = values;
        await dispatch(fetchAddUser(userData)).unwrap();
        resetForm();
        // Auto hide success message after 3 seconds
        setTimeout(() => {
          dispatch(resetAddUserState());
        }, 3000);
      } catch (err) {
        console.error('Error adding user:', err);
      }
    },
  });

  const handleReset = () => {
    formik.resetForm();
    dispatch(resetAddUserState());
  };

  // Helper function to get error class
  const getInputClass = (fieldName) => {
    const hasError = formik.touched[fieldName] && formik.errors[fieldName];
    const baseClass = "w-full px-4 py-3 border-2 rounded-lg focus:outline-none transition duration-200";

    if (hasError) {
      return `${baseClass} border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500`;
    }

    if (formik.touched[fieldName] && !formik.errors[fieldName]) {
      return `${baseClass} border-green-500 focus:ring-2 focus:ring-green-500 focus:border-green-500`;
    }

    return `${baseClass} border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent`;
  };

  useEffect(() => {
    return () => {
      dispatch(resetAddUserState());
    };
  }, [dispatch]);
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-linear-to-r from-blue-600 to-blue-700 px-8 py-6">
            <h2 className="text-3xl font-bold text-white">Thêm Người Dùng Mới</h2>
            <p className="text-blue-100 mt-2">Điền thông tin để tạo tài khoản người dùng</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-8 mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-sm">
              <div className="flex items-start">
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-semibold text-red-800">Lỗi khi thêm người dùng</h3>
                  <p className="mt-1 text-sm text-red-700">
                    {typeof error === 'string' ? error : error.content || error.message || 'Đã xảy ra lỗi không xác định'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {data && (
            <div className="mx-8 mt-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-lg shadow-sm animate-fade-in">
              <div className="flex items-start">
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-semibold text-green-800">Thành công!</h3>
                  <p className="mt-1 text-sm text-green-700">
                    Đã thêm người dùng thành công. Form sẽ được reset sau 3 giây.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form className="px-8 py-10" onSubmit={formik.handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tài khoản */}
              <div className="form-group">
                <label htmlFor="taiKhoan" className="block text-sm font-semibold text-gray-700 mb-2">
                  Tài khoản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="taiKhoan"
                  name="taiKhoan"
                  value={formik.values.taiKhoan}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('taiKhoan')}
                  placeholder="Nhập tài khoản (VD: user123)"
                />
                {formik.touched.taiKhoan && formik.errors.taiKhoan && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.taiKhoan}
                  </p>
                )}
              </div>

              {/* Họ tên */}
              <div className="form-group">
                <label htmlFor="hoTen" className="block text-sm font-semibold text-gray-700 mb-2">
                  Họ tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="hoTen"
                  name="hoTen"
                  value={formik.values.hoTen}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('hoTen')}
                  placeholder="Nhập họ và tên"
                />
                {formik.touched.hoTen && formik.errors.hoTen && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.hoTen}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('email')}
                  placeholder="example@email.com"
                />
                {formik.touched.email && formik.errors.email && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.email}
                  </p>
                )}
              </div>

              {/* Số điện thoại */}
              <div className="form-group">
                <label htmlFor="soDt" className="block text-sm font-semibold text-gray-700 mb-2">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="soDt"
                  name="soDt"
                  value={formik.values.soDt}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('soDt')}
                  placeholder="0912345678"
                />
                {formik.touched.soDt && formik.errors.soDt && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.soDt}
                  </p>
                )}
              </div>

              {/* Mật khẩu */}
              <div className="form-group">
                <label htmlFor="matKhau" className="block text-sm font-semibold text-gray-700 mb-2">
                  Mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  id="matKhau"
                  name="matKhau"
                  value={formik.values.matKhau}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('matKhau')}
                  placeholder="Nhập mật khẩu"
                />
                {formik.touched.matKhau && formik.errors.matKhau && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.matKhau}
                  </p>
                )}
              </div>

              {/* Xác nhận mật khẩu */}
              <div className="form-group">
                <label htmlFor="xacNhanMatKhau" className="block text-sm font-semibold text-gray-700 mb-2">
                  Xác nhận mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  id="xacNhanMatKhau"
                  name="xacNhanMatKhau"
                  value={formik.values.xacNhanMatKhau}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={getInputClass('xacNhanMatKhau')}
                  placeholder="Nhập lại mật khẩu"
                />
                {formik.touched.xacNhanMatKhau && formik.errors.xacNhanMatKhau && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.xacNhanMatKhau}
                  </p>
                )}
              </div>

              {/* Mã nhóm */}
              <div className="form-group">
                <label htmlFor="maNhom" className="block text-sm font-semibold text-gray-700 mb-2">
                  Mã nhóm <span className="text-red-500">*</span>
                </label>
                <select
                  id="maNhom"
                  name="maNhom"
                  value={formik.values.maNhom}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`${getInputClass('maNhom')} bg-white`}
                >
                  <option value="">Chọn mã nhóm</option>
                  <option value="GP01">GP01</option>
                  <option value="GP02">GP02</option>
                  <option value="GP03">GP03</option>
                  <option value="GP04">GP04</option>
                  <option value="GP05">GP05</option>
                  <option value="GP06">GP06</option>
                  <option value="GP07">GP07</option>
                  <option value="GP08">GP08</option>
                  <option value="GP09">GP09</option>
                  <option value="GP10">GP10</option>
                </select>
                {formik.touched.maNhom && formik.errors.maNhom && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.maNhom}
                  </p>
                )}
              </div>

              {/* Mã loại người dùng */}
              <div className="form-group">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Loại người dùng <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-6 items-center h-12">
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="maLoaiNguoiDung"
                      value="KhachHang"
                      checked={formik.values.maLoaiNguoiDung === 'KhachHang'}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-gray-700 font-medium">Khách hàng</span>
                  </label>
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="maLoaiNguoiDung"
                      value="QuanTri"
                      checked={formik.values.maLoaiNguoiDung === 'QuanTri'}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-gray-700 font-medium">Quản trị</span>
                  </label>
                </div>
                {formik.touched.maLoaiNguoiDung && formik.errors.maLoaiNguoiDung && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.maLoaiNguoiDung}
                  </p>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-linear-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý...
                  </span>
                ) : (
                  'Thêm người dùng'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
