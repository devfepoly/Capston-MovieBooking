import { lazy, ReactElement } from "react";
import { Route } from "react-router-dom";

// Eager loading for layouts and critical pages
import HomeTemplate from "@pages/HomeTemplate";
import AdminTemplate from "@pages/AdminTemplate";
import AdminAuth from "@pages/AdminTemplate/Auth";
import PageNotFound from "@pages/PageNotFound";

// Lazy loading for route components
const Home = lazy(() => import("@pages/HomeTemplate/Home"));
const About = lazy(() => import("@pages/HomeTemplate/About"));
const ListMovie = lazy(() => import("@pages/HomeTemplate/ListMovie"));
const DetailMovie = lazy(() => import("@pages/HomeTemplate/DetailMovie"));
const CinemaSchedule = lazy(() => import("@pages/HomeTemplate/CinemaSchedule"));
const Booking = lazy(() => import("@pages/HomeTemplate/Booking"));
const UserAuth = lazy(() => import("@pages/HomeTemplate/Auth"));
const Dashboard = lazy(() => import("@pages/AdminTemplate/Dashboard"));
const AddUser = lazy(() => import("@pages/AdminTemplate/AddUser"));
const MovieManagement = lazy(() => import("@pages/AdminTemplate/MovieManagement"));
const CinemaManagement = lazy(() => import("@pages/AdminTemplate/CinemaManagement"));
const APITest = lazy(() => import("@pages/APITest"));

// Route types
interface RouteChild {
  index?: boolean;
  path?: string;
  element: ReactElement;
}

interface RouteConfig {
  path?: string;
  element: ReactElement;
  children?: RouteChild[];
  index?: boolean;
}

// Route configuration with type safety
const routes: RouteConfig[] = [
  {
    path: "/",
    element: <HomeTemplate />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      { path: "movies", element: <ListMovie /> },
      { path: "movie/:id", element: <DetailMovie /> },
      { path: "detail/:id", element: <DetailMovie /> },
      { path: "cinema-schedule", element: <CinemaSchedule /> },
      { path: "booking/:maLichChieu", element: <Booking /> },
      { path: "auth", element: <UserAuth /> },
    ],
  },
  {
    path: "/admin",
    element: <AdminTemplate />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "add-user", element: <AddUser /> },
      { path: "movies", element: <MovieManagement /> },
      { path: "cinemas", element: <CinemaManagement /> },
      { path: "auth", element: <AdminAuth /> },
    ],
  },
  {
    path: "/api-test",
    element: <APITest />,
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
];

// Generate routes recursively
const generateRoutes = (routes: RouteConfig[]): ReactElement[] => {
  return routes.map((route, index) => {
    const { path, element, children, index: isIndex } = route;

    if (children) {
      return (
        <Route key={path || index} path={path} element={element}>
          {children.map((child, childIndex) => (
            <Route
              key={child.path || childIndex}
              index={child.index}
              path={child.path}
              element={child.element}
            />
          ))}
        </Route>
      );
    }

    return (
      <Route
        key={path || index}
        index={isIndex}
        path={path}
        element={element}
      />
    );
  });
};

export const renderNavbarHome = (): void => { };

export default generateRoutes(routes);
