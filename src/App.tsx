import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { pb } from './lib/pb'
import Login from './pages/Login'
import MyRooms from './pages/MyRooms'
import Room from './pages/Room'

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!pb.authStore.isValid) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            pb.authStore.isValid ? (
              <Navigate to="/rooms" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/login" element={<Login />} />
        <Route
          path="/rooms"
          element={
            <RequireAuth>
              <MyRooms />
            </RequireAuth>
          }
        />
        <Route
          path="/rooms/:slug"
          element={
            <RequireAuth>
              <Room />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
