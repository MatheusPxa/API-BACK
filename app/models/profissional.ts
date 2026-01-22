import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Disponibilidade from './disponibilidade.js'
import Consulta from './consulta.js'

export default class Profissional extends BaseModel {
  static table = 'profissionais'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare usuarioId: number

  @column()
  declare especialidade: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User, { foreignKey: 'usuarioId' })
  declare usuario: BelongsTo<typeof User>

  @hasMany(() => Disponibilidade, { foreignKey: 'profissionalId' })
  declare disponibilidades: HasMany<typeof Disponibilidade>

  @hasMany(() => Consulta, { foreignKey: 'profissionalId' })
  declare consultas: HasMany<typeof Consulta>
}
