export interface FilterLoadsFullData {
  [key: string]: string | boolean | Date | null
  formedAfter: string | Date | null
  formedBefore: string | Date | null
  fromDepartment: string
  id: string
  packaging: string
  service: string
  toDepartment: string
  status0: boolean
  status1: boolean
}
