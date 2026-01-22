import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'consultas'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('paciente_id').unsigned().references('id').inTable('pacientes').onDelete('CASCADE').notNullable()
      table.integer('profissional_id').unsigned().references('id').inTable('profissionais').onDelete('CASCADE').notNullable()
      table.date('data').notNullable()
      table.time('hora').notNullable()
      table.enum('status', ['agendada', 'cancelada', 'concluída']).defaultTo('agendada').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
