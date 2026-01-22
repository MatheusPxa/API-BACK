import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Profissional from './profissional.js'
import Paciente from './paciente.js'

export default class Consulta extends BaseModel {
  static table = 'consultas'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare pacienteId: number

  @column()
  declare profissionalId: number

  @column()
  declare data: string

  @column()
  declare hora: string

  @column()
  declare status: 'agendada' | 'cancelada' | 'concluída'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Profissional, { foreignKey: 'profissionalId' })
  declare profissional: BelongsTo<typeof Profissional>

  @belongsTo(() => Paciente, { foreignKey: 'pacienteId' })
  declare paciente: BelongsTo<typeof Paciente>
}
