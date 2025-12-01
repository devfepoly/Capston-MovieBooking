import { lazy } from "react";
import { Route } from "react-router-dom";

// Eager loading for layouts and critical pages
import HomeTemplate from "@pages/HomeTemplate";
import AdminTemplate from "@pages/AdminTemplate";
import Auth from "@pages/AdminTemplate/Auth";
import PageNotFound from "@pages/PageNotFound";

// Lazy loading for route components
const Home = lazy(() => import("@pages/HomeTemplate/Home"));
const About = lazy(() => import("@pages/HomeTemplate/About"));
const ListMovie = lazy(() => import("@pages/HomeTemplate/ListMovie"));
const Hooks = lazy(() => import("@pages/HomeTemplate/Hooks"));
const DetailMovie = lazy(() => import("@pages/HomeTemplate/DetailMovie"));
const Dashboard = lazy(() => import("@pages/AdminTemplate/Dashboard"));
const AddUser = lazy(() => import("@pages/AdminTemplate/AddUser"));

// Route configuration with type safety
const routes = [
  {
    path: "/",
    element: <HomeTemplate />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      { path: "list-movie", element: <ListMovie /> },
      { path: "hooks", element: <Hooks /> },
      { path: "detail-movie/:id", element: <DetailMovie /> },
    ],
  },
  {
    path: "/admin",
    element: <AdminTemplate />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "add-user", element: <AddUser /> },
    ],
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
];

// Generate routes recursively
const generateRoutes = (routes) => {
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

export const renderNavbarHome = () => { };

export default generateRoutes(routes);
