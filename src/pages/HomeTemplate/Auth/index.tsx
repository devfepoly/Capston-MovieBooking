import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Tabs,
  Tab,
  InputAdornment,
  IconButton,
  Alert,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  Phone,
  Badge,
  LocalMovies
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux';
import { dangNhap, dangKy } from '@/store/quanLyNguoiDung.slice';
import Navbar from '@/components/Navbar';

// Validation schemas
const loginSchema = yup.object({
  taiKhoan: yup.string().required('Vui lòng nhập tài khoản'),
  matKhau: yup.string().required('Vui lòng nhập mật khẩu'),
});

const registerSchema = yup.object({
  taiKhoan: yup
    .string()
    .required('Vui lòng nhập tài khoản')
    .min(4, 'Tài khoản tối thiểu 4 ký tự'),
  matKhau: yup
    .string()
    .required('Vui lòng nhập mật khẩu')
    .min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  email: yup
    .string()
    .required('Vui lòng nhập email')
    .email('Email không hợp lệ'),
  soDt: yup
    .string()
    .required('Vui lòng nhập số điện thoại')
    .matches(/^[0-9]+$/, 'Số điện thoại không hợp lệ'),
  hoTen: yup.string().required('Vui lòng nhập họ tên'),
});

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box className="pt-6">{children}</Box>}
    </div>
  );
}

export default function AuthPage() {
  const [tabValue, setTabValue] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading, error, user } = useAppSelector(state => state.quanLyNguoiDung);

  const loginFormik = useFormik({
    initialValues: { taiKhoan: '', matKhau: '' },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      const result = await dispatch(dangNhap(values));
      if (dangNhap.fulfilled.match(result)) {
        navigate('/');
      }
    },
  });

  const registerFormik = useFormik({
    initialValues: {
      taiKhoan: '',
      matKhau: '',
      email: '',
      soDt: '',
      hoTen: '',
      maNhom: 'GP01',
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      const result = await dispatch(dangKy(values));
      if (dangKy.fulfilled.match(result)) {
        setTabValue(0); // Switch to login tab
      }
    },
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (user) {
    return null;
  }

  return (
    <Box className="min-h-screen bg-background">
      <Navbar />

      {/* Background */}
      <Box
        className="fixed inset-0 -z-10"
        sx={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0.95))',
          }
        }}
      />

      <Container maxWidth="sm" className="py-16 relative">
        <Card className="bg-secondary/95 backdrop-blur-xl border border-gray-700">
          <CardContent className="p-8">
            {/* Logo */}
            <Box className="text-center mb-6">
              <LocalMovies className="text-primary text-5xl mb-2" />
              <Typography variant="h4" className="text-white font-bold">
                CYBERCINEMA
              </Typography>
              <Typography variant="body2" className="text-gray-400 mt-1">
                {tabValue === 0 ? 'Đăng nhập để đặt vé xem phim' : 'Đăng ký tài khoản mới'}
              </Typography>
            </Box>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" className="mb-4">
                {error}
              </Alert>
            )}

            {/* Tabs */}
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              variant="fullWidth"
              className="mb-4"
              sx={{
                '& .MuiTab-root': { color: 'gray' },
                '& .Mui-selected': { color: '#e50914' },
                '& .MuiTabs-indicator': { backgroundColor: '#e50914' },
              }}
            >
              <Tab label="Đăng nhập" />
              <Tab label="Đăng ký" />
            </Tabs>

            {/* Login Form */}
            <TabPanel value={tabValue} index={0}>
              <form onSubmit={loginFormik.handleSubmit}>
                <Box className="space-y-4">
                  <TextField
                    fullWidth
                    name="taiKhoan"
                    label="Tài khoản"
                    value={loginFormik.values.taiKhoan}
                    onChange={loginFormik.handleChange}
                    onBlur={loginFormik.handleBlur}
                    error={loginFormik.touched.taiKhoan && Boolean(loginFormik.errors.taiKhoan)}
                    helperText={loginFormik.touched.taiKhoan && loginFormik.errors.taiKhoan}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    name="matKhau"
                    label="Mật khẩu"
                    type={showPassword ? 'text' : 'password'}
                    value={loginFormik.values.matKhau}
                    onChange={loginFormik.handleChange}
                    onBlur={loginFormik.handleBlur}
                    error={loginFormik.touched.matKhau && Boolean(loginFormik.errors.matKhau)}
                    helperText={loginFormik.touched.matKhau && loginFormik.errors.matKhau}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock className="text-gray-400" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            className="text-gray-400"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    className="bg-primary hover:bg-primary/80 py-3"
                  >
                    {loading ? <CircularProgress size={24} className="text-white" /> : 'Đăng nhập'}
                  </Button>
                </Box>
              </form>

              <Divider className="bg-gray-700 my-6">
                <Typography variant="body2" className="text-gray-500">
                  hoặc
                </Typography>
              </Divider>

              <Box className="text-center">
                <Typography variant="body2" className="text-gray-400">
                  Chưa có tài khoản?{' '}
                  <Button
                    onClick={() => setTabValue(1)}
                    className="text-primary hover:underline"
                  >
                    Đăng ký ngay
                  </Button>
                </Typography>
              </Box>
            </TabPanel>

            {/* Register Form */}
            <TabPanel value={tabValue} index={1}>
              <form onSubmit={registerFormik.handleSubmit}>
                <Box className="space-y-4">
                  <TextField
                    fullWidth
                    name="hoTen"
                    label="Họ và tên"
                    value={registerFormik.values.hoTen}
                    onChange={registerFormik.handleChange}
                    onBlur={registerFormik.handleBlur}
                    error={registerFormik.touched.hoTen && Boolean(registerFormik.errors.hoTen)}
                    helperText={registerFormik.touched.hoTen && registerFormik.errors.hoTen}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Badge className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    name="taiKhoan"
                    label="Tài khoản"
                    value={registerFormik.values.taiKhoan}
                    onChange={registerFormik.handleChange}
                    onBlur={registerFormik.handleBlur}
                    error={registerFormik.touched.taiKhoan && Boolean(registerFormik.errors.taiKhoan)}
                    helperText={registerFormik.touched.taiKhoan && registerFormik.errors.taiKhoan}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    name="email"
                    label="Email"
                    type="email"
                    value={registerFormik.values.email}
                    onChange={registerFormik.handleChange}
                    onBlur={registerFormik.handleBlur}
                    error={registerFormik.touched.email && Boolean(registerFormik.errors.email)}
                    helperText={registerFormik.touched.email && registerFormik.errors.email}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    name="soDt"
                    label="Số điện thoại"
                    value={registerFormik.values.soDt}
                    onChange={registerFormik.handleChange}
                    onBlur={registerFormik.handleBlur}
                    error={registerFormik.touched.soDt && Boolean(registerFormik.errors.soDt)}
                    helperText={registerFormik.touched.soDt && registerFormik.errors.soDt}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    name="matKhau"
                    label="Mật khẩu"
                    type={showPassword ? 'text' : 'password'}
                    value={registerFormik.values.matKhau}
                    onChange={registerFormik.handleChange}
                    onBlur={registerFormik.handleBlur}
                    error={registerFormik.touched.matKhau && Boolean(registerFormik.errors.matKhau)}
                    helperText={registerFormik.touched.matKhau && registerFormik.errors.matKhau}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock className="text-gray-400" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            className="text-gray-400"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    className="bg-primary hover:bg-primary/80 py-3"
                  >
                    {loading ? <CircularProgress size={24} className="text-white" /> : 'Đăng ký'}
                  </Button>
                </Box>
              </form>

              <Box className="text-center mt-6">
                <Typography variant="body2" className="text-gray-400">
                  Đã có tài khoản?{' '}
                  <Button
                    onClick={() => setTabValue(0)}
                    className="text-primary hover:underline"
                  >
                    Đăng nhập
                  </Button>
                </Typography>
              </Box>
            </TabPanel>
          </CardContent>
        </Card>

        {/* Footer Links */}
        <Box className="text-center mt-8">
          <Typography variant="body2" className="text-gray-500">
            Bằng việc đăng ký, bạn đồng ý với{' '}
            <RouterLink to="/terms" className="text-primary hover:underline">
              Điều khoản sử dụng
            </RouterLink>{' '}
            và{' '}
            <RouterLink to="/privacy" className="text-primary hover:underline">
              Chính sách bảo mật
            </RouterLink>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
