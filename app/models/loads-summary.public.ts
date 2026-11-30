export interface LoadsSummary {
  totalRecords: number
  totalInStorage: number
  totalWeight: number
  totalVolume: number
  totalByDepartment: {[departmentId: string]: number}
  totalByService: {[serviceId: string]: number}
  totalByPackaging: {[packagingId: string]: number}
}
