import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Consulta from './consulta.js'

export default class Paciente extends BaseModel {
  static table = 'pacientes'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare usuarioId: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'usuarioId' })
  declare usuario: BelongsTo<typeof User>

  @hasMany(() => Consulta, { foreignKey: 'pacienteId' })
  declare consultas: HasMany<typeof Consulta>
}
