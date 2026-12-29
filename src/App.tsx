import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import MyDecisions from './pages/MyDecisions'
import MyRequests from './pages/MyRequests'
import NewRequest from './pages/NewRequest'
import NotFound from './pages/NotFound'
import RequestDetail from './pages/RequestDetail'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route element={<RequireAuth />}>
            <Route path="nueva-solicitud" element={<NewRequest />} />
            <Route path="mis-solicitudes" element={<MyRequests />} />
            <Route path="solicitudes/:id" element={<RequestDetail />} />
            <Route path="resoluciones" element={<MyDecisions />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
