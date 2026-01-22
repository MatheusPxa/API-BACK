import type { HttpContext } from '@adonisjs/core/http'
import Consulta from '#models/consulta'
import Paciente from '#models/paciente'
import Profissional from '#models/profissional'
import Disponibilidade from '#models/disponibilidade'
import { createConsultaValidator, updateConsultaValidator } from '#validators/consulta'
import { DateTime } from 'luxon'

export default class ConsultasController {
  async store({ request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    if (user.tipo !== 'paciente') {
      return response.forbidden({ message: 'Apenas pacientes podem agendar consultas' })
    }

    const paciente = await Paciente.findByOrFail('usuarioId', user.id)
    const data = await request.validateUsing(createConsultaValidator)

    const profissional = await Profissional.find(data.profissional_id)
    if (!profissional) {
      return response.notFound({ message: 'Profissional nao encontrado' })
    }

    const dataConsulta = DateTime.fromISO(data.data)
    const diaDaSemana = dataConsulta.weekday % 7

    const disponibilidade = await Disponibilidade.query()
      .where('profissionalId', data.profissional_id)
      .where('diaDaSemana', diaDaSemana)
      .where('horaInicio', '<=', data.hora)
      .where('horaFim', '>', data.hora)
      .first()

    if (!disponibilidade) {
      return response.badRequest({
        message: 'Horario fora da disponibilidade do profissional',
      })
    }

    const consultaExistente = await Consulta.query()
      .where('profissionalId', data.profissional_id)
      .where('data', data.data)
      .where('hora', data.hora)
      .whereNot('status', 'cancelada')
      .first()

    if (consultaExistente) {
      return response.conflict({
        message: 'Ja existe uma consulta agendada para este horario',
      })
    }

    const consulta = await Consulta.create({
      pacienteId: paciente.id,
      profissionalId: data.profissional_id,
      data: data.data,
      hora: data.hora,
      status: 'agendada',
    })

    return response.created(consulta)
  }

  async update({ params, request, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const consulta = await Consulta.findOrFail(params.id)

    if (consulta.status === 'cancelada') {
      return response.badRequest({ message: 'Consultas canceladas nao podem ser atualizadas' })
    }

    const paciente = await Paciente.findBy('usuarioId', user.id)
    if (!paciente || consulta.pacienteId !== paciente.id) {
      return response.forbidden({ message: 'Voce nao tem permissao para atualizar esta consulta' })
    }

    const data = await request.validateUsing(updateConsultaValidator)

    if (data.data && data.hora) {
      const dataConsulta = DateTime.fromISO(data.data)
      const diaDaSemana = dataConsulta.weekday % 7

      const disponibilidade = await Disponibilidade.query()
        .where('profissionalId', consulta.profissionalId)
        .where('diaDaSemana', diaDaSemana)
        .where('horaInicio', '<=', data.hora)
        .where('horaFim', '>', data.hora)
        .first()

      if (!disponibilidade) {
        return response.badRequest({
          message: 'Horario fora da disponibilidade do profissional',
        })
      }

      const consultaExistente = await Consulta.query()
        .where('profissionalId', consulta.profissionalId)
        .where('data', data.data)
        .where('hora', data.hora)
        .whereNot('id', consulta.id)
        .whereNot('status', 'cancelada')
        .first()

      if (consultaExistente) {
        return response.conflict({
          message: 'Ja existe uma consulta agendada para este horario',
        })
      }
    }

    consulta.merge({
      data: data.data ?? consulta.data,
      hora: data.hora ?? consulta.hora,
      status: data.status ?? consulta.status,
    })

    await consulta.save()

    return response.ok(consulta)
  }

  async destroy({ params, response, auth }: HttpContext) {
    const user = auth.getUserOrFail()
    const consulta = await Consulta.findOrFail(params.id)

    const paciente = await Paciente.findBy('usuarioId', user.id)
    if (!paciente || consulta.pacienteId !== paciente.id) {
      return response.forbidden({ message: 'Apenas o paciente pode cancelar suas proprias consultas' })
    }

    consulta.status = 'cancelada'
    await consulta.save()

    return response.ok({ message: 'Consulta cancelada com sucesso' })
  }

  async index({ response, auth }: HttpContext) {
    const user = auth.getUserOrFail()

    const paciente = await Paciente.findBy('usuarioId', user.id)
    if (!paciente) {
      return response.forbidden({ message: 'Apenas pacientes podem listar suas consultas' })
    }

    const consultas = await Consulta.query()
      .where('pacienteId', paciente.id)
      .preload('profissional', (query) => {
        query.preload('usuario')
      })

    return response.ok(
      consultas.map((c) => ({
        id: c.id,
        data: c.data,
        hora: c.hora,
        status: c.status,
        profissional: {
          id: c.profissional.id,
          especialidade: c.profissional.especialidade,
          nome: c.profissional.usuario.nome,
        },
      }))
    )
  }
}
