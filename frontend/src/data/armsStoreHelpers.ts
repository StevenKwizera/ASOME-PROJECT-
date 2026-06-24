import { Floor, Residence } from '../types';

export const buildFloorsFromResidences = (residences: Residence[]): Floor[] =>
  residences.flatMap((res) =>
    Array.from({ length: res.totalFloors }, (_, i) => ({
      id: `${res.id}-floor-${i + 1}`,
      residenceId: res.id,
      floorNumber: i + 1,
      label: `Floor ${i + 1}`,
      capacity: Math.ceil(res.capacity / res.totalFloors),
      currentOccupancy: Math.ceil(res.currentOccupancy / res.totalFloors),
    }))
  );
