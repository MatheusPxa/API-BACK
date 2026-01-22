import type { HttpContext } from '@adonisjs/core/http'
import Profissional from '#models/profissional'
import User from '#models/user'
import { createProfissionalValidator } from '#validators/profissional'

export default class ProfissionaisController {
  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(createProfissionalValidator)

    const user = await User.create({
      nome: data.nome,
      email: data.email,
      password: data.password,
      tipo: 'profissional',
    })

    const profissional = await Profissional.create({
      usuarioId: user.id,
      especialidade: data.especialidade,
    })

    return response.created({
      id: profissional.id,
      especialidade: profissional.especialidade,
      usuario: {
        id: user.id,
        nome: user.nome,
        email: user.email,
      },
    })
  }

  async index({ response }: HttpContext) {
    const profissionais = await Profissional.query().preload('usuario')

    return response.ok(
      profissionais.map((p) => ({
        id: p.id,
        especialidade: p.especialidade,
        usuario: {
          id: p.usuario.id,
          nome: p.usuario.nome,
          email: p.usuario.email,
        },
      }))
    )
  }

  async show({ params, response }: HttpContext) {
    const profissional = await Profissional.query()
      .where('id', params.id)
      .preload('usuario')
      .preload('disponibilidades')
      .firstOrFail()

    return response.ok({
      id: profissional.id,
      especialidade: profissional.especialidade,
      usuario: {
        id: profissional.usuario.id,
        nome: profissional.usuario.nome,
        email: profissional.usuario.email,
      },
      disponibilidades: profissional.disponibilidades,
    })
  }
}
