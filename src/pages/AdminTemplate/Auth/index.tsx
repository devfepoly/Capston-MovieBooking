import { authService } from "./slice";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useFormik } from "formik";
import { authValidationSchema, authInitialValues } from "./validation";
import Loader from "@/components/Loading";
import type { RootState, AppDispatch } from "@/store";

export default function Auth() {
  const dispatch = useDispatch<AppDispatch>();
  const authState = useSelector((state: RootState) => state.authReducer);
  const { loading, error, data } = authState;

  const formik = useFormik({
    initialValues: authInitialValues,
    validationSchema: authValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      dispatch(authService(values));
    },
  });

  // Helper function to get error class
  const getInputClass = (fieldName: keyof typeof formik.values) => {
    const hasError = formik.touched[fieldName] && formik.errors[fieldName];
    const baseClass = "bg-white border text-gray-900 text-sm rounded-lg block w-full px-3 py-2.5 placeholder:text-gray-400 transition-all";

    if (hasError) {
      return `${baseClass} border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500`;
    }

    if (formik.touched[fieldName] && !formik.errors[fieldName]) {
      return `${baseClass} border-green-500 focus:ring-2 focus:ring-green-200 focus:border-green-500`;
    }

    return `${baseClass} border-gray-300 focus:ring-2 focus:ring-blue-200 focus:border-blue-500`;
  };

  if (data) {
    // Redirect to admin dashboard
    return <Navigate to="/admin/dashboard" />;
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            Đăng nhập quản trị
          </h2>
          <p className="text-gray-600">
            Vui lòng nhập thông tin tài khoản của bạn
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} autoComplete="off" className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
          {error && (
            <div
              className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200"
              role="alert"
            >
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-semibold">Đăng nhập thất bại</p>
                  <p className="mt-1">{typeof error === 'string' ? error : 'Tài khoản hoặc mật khẩu không đúng'}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label htmlFor="taiKhoan" className="block mb-2 text-sm font-semibold text-gray-700">
                Tài khoản <span className="text-red-500">*</span>
              </label>
              <input
                id="taiKhoan"
                name="taiKhoan"
                type="text"
                autoComplete="off"
                value={formik.values.taiKhoan}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={getInputClass('taiKhoan')}
                placeholder="Nhập tài khoản"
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

            <div>
              <label htmlFor="matKhau" className="block mb-2 text-sm font-semibold text-gray-700">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <input
                id="matKhau"
                name="matKhau"
                type="password"
                autoComplete="off"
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
          </div>

          <button
            type="submit"
            disabled={loading || !formik.isValid}
            className="w-full mt-6 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 font-semibold rounded-lg text-base px-5 py-3 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang đăng nhập...
              </span>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
