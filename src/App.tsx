import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { ExerciseDetail } from './pages/ExerciseDetail'
import { ExerciseForm } from './pages/ExerciseForm'
import { ExerciseList } from './pages/ExerciseList'
import { ForgotPassword } from './pages/ForgotPassword'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { NewPassword } from './pages/NewPassword'
import { NotFound } from './pages/NotFound'
import { SignUp } from './pages/SignUp'
import { Weights } from './pages/Weights'
import { WorkoutDetail } from './pages/WorkoutDetail'
import { WorkoutForm } from './pages/WorkoutForm'

const router = createBrowserRouter([
  // Telas que não precisam de login
  { path: '/login', element: <Login /> },
  { path: '/cadastro', element: <SignUp /> },
  { path: '/esqueci-senha', element: <ForgotPassword /> },
  { path: '/nova-senha', element: <NewPassword /> },

  // Todas as outras telas só abrem com login
  {
    path: '/',
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: 'treinos/novo', element: <WorkoutForm /> },
      { path: 'treinos/:id', element: <WorkoutDetail /> },
      { path: 'treinos/:id/editar', element: <WorkoutForm /> },
      { path: 'exercicios', element: <ExerciseList /> },
      { path: 'exercicios/novo', element: <ExerciseForm /> },
      { path: 'exercicios/:id', element: <ExerciseDetail /> },
      { path: 'exercicios/:id/editar', element: <ExerciseForm /> },
      { path: 'cargas', element: <Weights /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
