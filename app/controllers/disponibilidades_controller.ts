import type { HttpContext } from '@adonisjs/core/http'
import Disponibilidade from '#models/disponibilidade'
import Profissional from '#models/profissional'
import { createDisponibilidadeValidator } from '#validators/disponibilidade'

export default class DisponibilidadesController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    if (user.tipo !== 'profissional') {
      return response.forbidden({ message: 'Apenas profissionais podem cadastrar disponibilidades' })
    }

    const profissional = await Profissional.findByOrFail('usuarioId', user.id)
    const data = await request.validateUsing(createDisponibilidadeValidator)

    const disponibilidade = await Disponibilidade.create({
      profissionalId: profissional.id,
      diaDaSemana: data.dia_da_semana,
      horaInicio: data.hora_inicio,
      horaFim: data.hora_fim,
    })

    return response.created(disponibilidade)
  }

  async index({ params, response }: HttpContext) {
    const disponibilidades = await Disponibilidade.query().where(
      'profissionalId',
      params.profissional_id
    )

    return response.ok(disponibilidades)
  }
}
