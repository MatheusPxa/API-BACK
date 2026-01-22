import vine from '@vinejs/vine'

export const createConsultaValidator = vine.compile(
  vine.object({
    profissional_id: vine.number().positive(),
    data: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    hora: vine.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
  })
)

export const updateConsultaValidator = vine.compile(
  vine.object({
    data: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    hora: vine.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
    status: vine.enum(['agendada', 'concluída']).optional(),
  })
)
