import vine from '@vinejs/vine'

export const createProfissionalValidator = vine.compile(
  vine.object({
    nome: vine.string().trim().minLength(2),
    email: vine.string().email().normalizeEmail(),
    password: vine.string().minLength(6),
    especialidade: vine.string().trim().minLength(2),
  })
)
