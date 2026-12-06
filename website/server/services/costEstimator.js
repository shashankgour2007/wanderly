// Computes itemized round-trip travel and stay cost estimates in INR (and USD)

export function estimateTripCost({
  destination,
  route,
  travelers = 2,
  days,
  tier = 'mid',
  transportMode = 'auto',
}) {
  const safeTravelers = Math.max(1, Math.min(12, Number(travelers) || 2));
  const safeDays = Math.max(1, Math.min(14, Number(days) || destination.recommendedDays || 4));
  const safeTier = ['budget', 'mid', 'luxury'].includes(tier) ? tier : 'mid';
  const rates = destination.dailyCostInr[safeTier];

  const airKm = route.airKm || 800;
  const roadKm = route.roadKm || Math.round(airKm * 1.28);
  const isIsland = destination.id === 'andaman-havelock';

  // Determine chosen transport mode
  let chosenMode = transportMode;
  if (chosenMode === 'auto') {
    if (isIsland || airKm > 700) chosenMode = 'flight';
    else if (airKm > 320) chosenMode = 'train';
    else chosenMode = 'road';
  }

  // Round-trip intercity transport per person
  let intercityPerPerson = 0;
  let transportLabel = '';
  let lastMileTotal = 0;

  if (chosenMode === 'flight' || isIsland) {
    const baseFare = Math.min(14500, Math.max(4200, Math.round(3100 + airKm * 4.2)));
    const tierMultiplier = safeTier === 'luxury' ? 1.55 : safeTier === 'budget' ? 0.85 : 1.0;
    intercityPerPerson = Math.round(baseFare * 2 * tierMultiplier);
    const transferKm = destination.nearestAirport?.transferKm || 30;
    lastMileTotal = Math.round((isIsland ? 3200 : transferKm * 24) * 2); // cab or ferry round trip
    transportLabel = isIsland
      ? `Round-trip Flight to Port Blair + Makruzz Ferry`
      : `Round-trip Flight to ${destination.nearestAirport.code} + Airport Cab`;
  } else if (chosenMode === 'train') {
    const trainFareOneWay =
      safeTier === 'luxury'
        ? Math.round(1400 + roadKm * 2.1)
        : safeTier === 'budget'
        ? Math.round(450 + roadKm * 0.75)
        : Math.round(850 + roadKm * 1.35);
    intercityPerPerson = trainFareOneWay * 2;
    const railTransferKm = destination.nearestRail?.transferKm || 20;
    lastMileTotal = Math.round(Math.max(400, railTransferKm * 22) * 2);
    transportLabel = `Round-trip Train (${
      safeTier === 'budget' ? 'Sleeper/3E' : safeTier === 'luxury' ? '1AC/Vande Bharat Exec' : '3AC/Chair Car'
    }) + Station Transfer`;
  } else {
    // Road trip / self-drive fuel + tolls or outstation cab shared by travelers
    const perKmRate = safeTier === 'luxury' ? 22 : safeTier === 'budget' ? 9 : 14;
    const totalRoadVehicle = Math.round(roadKm * 2 * perKmRate + Math.round(roadKm / 120) * 180);
    intercityPerPerson = Math.round(totalRoadVehicle / safeTravelers);
    lastMileTotal = 0;
    transportLabel = `${
      safeTier === 'budget' ? 'Self-Drive / Shared Highway Bus' : 'Private Outstation Cab / SUV'
    } (${roadKm} km each way)`;
  }

  const roomsNeeded = Math.ceil(safeTravelers / 2);
  const nights = Math.max(1, safeDays - 1);

  const intercityTotal = intercityPerPerson * safeTravelers + lastMileTotal;
  const accommodationTotal = rates.stay * nights * roomsNeeded;
  const foodTotal = rates.food * safeDays * safeTravelers;
  const localSightseeingTotal = rates.local * safeDays * roomsNeeded + rates.entry * safeDays * safeTravelers;

  const grandTotal = intercityTotal + accommodationTotal + foodTotal + localSightseeingTotal;
  const perPerson = Math.round(grandTotal / safeTravelers);

  return {
    tier: safeTier,
    transportMode: chosenMode,
    transportLabel,
    travelers: safeTravelers,
    days: safeDays,
    nights,
    roomsNeeded,
    breakdownInr: {
      intercityAndTransfers: intercityTotal,
      accommodation: accommodationTotal,
      foodAndDining: foodTotal,
      localTransportAndEntries: localSightseeingTotal,
    },
    totalInr: grandTotal,
    perPersonInr: perPerson,
    optionsSummary: {
      flightEstimatePerPerson: Math.round((3100 + airKm * 4.2) * 2),
      trainEstimatePerPerson: isIsland ? null : Math.round((850 + roadKm * 1.35) * 2),
      roadEstimateTotalVehicle: isIsland ? null : Math.round(roadKm * 2 * 14),
    },
  };
}
