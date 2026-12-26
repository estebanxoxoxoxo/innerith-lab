import { createBrowserRouter, redirect } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import Posts from './pages/Posts';
import Post from './pages/Post';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'articulos', element: <Posts kind="articles" /> },
      { path: 'articulos/:slug', element: <Post kind="articles" /> },
      // El nombre anterior de la sección.
      { path: 'pensamientos', loader: () => redirect('/articulos') },
      { path: 'noticias', element: <Posts kind="news" /> },
      { path: 'noticias/:slug', element: <Post kind="news" /> },
      { path: 'contacto', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
