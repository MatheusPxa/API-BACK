import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Paciente from '#models/paciente'
import Profissional from '#models/profissional'
import { registerValidator, loginValidator } from '#validators/auth'

export default class AuthController {
  async register({ request, response }: HttpContext) {
    const data = await request.validateUsing(registerValidator)

    const user = await User.create({
      nome: data.nome,
      email: data.email,
      password: data.password,
      tipo: data.tipo,
    })

    if (data.tipo === 'paciente') {
      await Paciente.create({ usuarioId: user.id })
    } else if (data.tipo === 'profissional') {
      await Profissional.create({
        usuarioId: user.id,
        especialidade: data.especialidade!,
      })
    }

    const token = await User.accessTokens.create(user)

    return response.created({
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        tipo: user.tipo,
      },
      token: token.value!.release(),
    })
  }

  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)

    return response.ok({
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        tipo: user.tipo,
      },
      token: token.value!.release(),
    })
  }
}
