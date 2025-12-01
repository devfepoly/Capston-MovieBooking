import { authService } from "./slice";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { useFormik } from "formik";
import { authValidationSchema, authInitialValues } from "./validation";
import Loader from "@/components/Loading";

export default function Auth() {
  const dispatch = useDispatch();
  const authState = useSelector((state) => state.authReducer);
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
  const getInputClass = (fieldName) => {
    const hasError = formik.touched[fieldName] && formik.errors[fieldName];
    const baseClass = "bg-neutral-secondary-medium border text-heading text-sm rounded-base block w-full px-3 py-2.5 shadow-xs placeholder:text-body";

    if (hasError) {
      return `${baseClass} border-red-500 focus:ring-red-500 focus:border-red-500`;
    }

    if (formik.touched[fieldName] && !formik.errors[fieldName]) {
      return `${baseClass} border-green-500 focus:ring-green-500 focus:border-green-500`;
    }

    return `${baseClass} border-default-medium focus:ring-brand focus:border-brand`;
  };

  if (data) {
    // Redirect to admin dashboard
    return <Navigate to="/admin/dashboard" />;
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-heading">
            Đăng nhập quản trị
          </h2>
          <p className="mt-2 text-center text-sm text-body">
            Vui lòng nhập thông tin tài khoản của bạn
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="mt-8 space-y-6 bg-white p-8 rounded-xl shadow-lg">
          {error && (
            <div
              className="p-4 text-sm text-fg-danger-strong rounded-base bg-danger-soft border-l-4 border-red-500"
              role="alert"
            >
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-semibold">Đăng nhập thất bại</p>
                  <p className="mt-1">{error.response?.data?.content || 'Tài khoản hoặc mật khẩu không đúng'}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="taiKhoan" className="block mb-2.5 text-sm font-medium text-heading">
                Tài khoản <span className="text-red-500">*</span>
              </label>
              <input
                id="taiKhoan"
                name="taiKhoan"
                type="text"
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
              <label htmlFor="matKhau" className="block mb-2.5 text-sm font-medium text-heading">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <input
                id="matKhau"
                name="matKhau"
                type="password"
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
            className="w-full text-white bg-brand box-border border border-transparent hover:bg-brand-strong focus:ring-4 focus:ring-brand-medium shadow-xs font-medium leading-5 rounded-base text-sm px-4 py-3 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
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
