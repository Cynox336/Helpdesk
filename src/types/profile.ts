export type Role = 'agente' | 'supervisor'

export interface Profile {
  id: string
  fullName: string
  role: Role
}
