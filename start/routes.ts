import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const AuthController = () => import('#controllers/auth_controller')
const ProfissionaisController = () => import('#controllers/profissionais_controller')
const DisponibilidadesController = () => import('#controllers/disponibilidades_controller')
const ConsultasController = () => import('#controllers/consultas_controller')

router.get('/', async () => {
  return { message: 'API de Agendamento de Consultas' }
})

router.group(() => {
  router.post('/register', [AuthController, 'register'])
  router.post('/login', [AuthController, 'login'])
}).prefix('/auth')

router.post('/profissionais', [ProfissionaisController, 'store'])

router.group(() => {
  router.get('/profissionais', [ProfissionaisController, 'index'])
  router.get('/profissionais/:id', [ProfissionaisController, 'show'])

  router.post('/disponibilidades', [DisponibilidadesController, 'store'])
  router.get('/disponibilidades/:profissional_id', [DisponibilidadesController, 'index'])

  router.get('/consultas', [ConsultasController, 'index'])
  router.post('/consultas', [ConsultasController, 'store'])
  router.put('/consultas/:id', [ConsultasController, 'update'])
  router.delete('/consultas/:id', [ConsultasController, 'destroy'])
}).use(middleware.auth())
