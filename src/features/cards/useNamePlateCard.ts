import { useQuery } from '@tanstack/vue-query'
import api from '@/api' // Import your API instance

const vw_getnameplate_energy = async () => {
  const response = await api.get('/vw_getnameplate_energy')
  return response.data
}

export default () => {
  const {
    data: nameplateEnergy,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['nameplateEnergy'],
    queryFn: vw_getnameplate_energy,
    select: (data) => data[0].total_nameplateenergy,
  })

  return { nameplateEnergy, isLoading, error }
}
