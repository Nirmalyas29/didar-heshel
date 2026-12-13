import { createBrowserRouter } from 'react-router-dom'
import { PageLoader, RouteError } from '@/components/common'
import { MainLayout } from '@/components/layout'
import { ROUTES } from '@/constants/routes'

/*
 * Route table. Pages are code-split with React Router's `lazy`; each page
 * module exports a `Component`. To add a page: create it in src/pages,
 * add its path to constants/routes.js, then add one line here.
 */
export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <MainLayout />,
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    children: [
      { index: true, lazy: () => import('@/pages/HomePage') },
      { path: ROUTES.menu.slice(1), lazy: () => import('@/pages/MenuPage') },
      { path: ROUTES.about.slice(1), lazy: () => import('@/pages/AboutPage') },
      { path: ROUTES.contact.slice(1), lazy: () => import('@/pages/ContactPage') },
      { path: ROUTES.cart.slice(1), lazy: () => import('@/pages/CartPage') },
      { path: ROUTES.admin.slice(1), lazy: () => import('@/pages/AdminPage') },
      { path: '*', lazy: () => import('@/pages/NotFoundPage') },
    ],
  },
])
