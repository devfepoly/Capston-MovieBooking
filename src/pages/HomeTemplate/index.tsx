import { Outlet } from "react-router-dom";
import { Suspense } from "react";
import { Box, CircularProgress } from "@mui/material";

// Loading fallback component
function LoadingFallback() {
  return (
    <Box className="min-h-screen bg-background flex items-center justify-center">
      <CircularProgress color="primary" size={60} />
    </Box>
  );
}

export default function HomeTemplate() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Outlet />
    </Suspense>
  );
}
