import { Box, CircularProgress, Typography } from "@mui/material";
import { LocalMovies } from "@mui/icons-material";

interface LoaderProps {
  fullScreen?: boolean;
  size?: "small" | "default" | "large";
  message?: string;
}

const sizeMap = {
  small: 30,
  default: 50,
  large: 80,
};

export default function Loader({
  fullScreen = true,
  size = "default",
  message = "Đang tải..."
}: LoaderProps) {
  const loaderContent = (
    <Box className="flex flex-col items-center justify-center gap-4">
      {/* Logo Animation */}
      <Box className="relative">
        <CircularProgress
          size={sizeMap[size]}
          thickness={2}
          className="text-primary"
        />
        <Box className="absolute inset-0 flex items-center justify-center">
          <LocalMovies
            className="text-primary animate-pulse"
            sx={{ fontSize: sizeMap[size] * 0.5 }}
          />
        </Box>
      </Box>

      {/* Loading Text */}
      <Typography
        variant={size === 'large' ? 'h6' : 'body2'}
        className="text-gray-400 animate-pulse"
      >
        {message}
      </Typography>
    </Box>
  );

  if (fullScreen) {
    return (
      <Box className="fixed inset-0 bg-background flex items-center justify-center z-50">
        {loaderContent}
      </Box>
    );
  }

  return loaderContent;
}
