import { MOTION_OBJECTS_CATALOG } from '../data/motionObjectsCatalog';
import { isStickmanObjectId } from './renderers/renderStickmen';
import { CanvasSceneItem, VehicleMountLink } from '../types/studio';

export type VehicleRideStyle = 'car-cabin' | 'open-bike' | 'truck-cab' | 'cockpit' | 'boat-helm';

export interface VehicleSeatProfile {
  offsetX: number;
  offsetY: number;
  driverScale: number;
  clipLowerBody: boolean;
  clipBottomY: number;
  rideStyle: VehicleRideStyle;
}

const VEHICLE_ID_SET = new Set<string>([
  ...MOTION_OBJECTS_CATALOG.filter((o) => o.category === 'vehicles').map((o) => o.id),
  'th-vw-van',
]);

const NON_HUMAN_CHARACTER_IDS = new Set<string>([
  'red-ghost',
  'running-cheetah',
  'flying-bird',
  'swimming-fish',
  'jumping-cat',
  'walking-dog',
  'hopping-rabbit',
  'galloping-horse',
  'climbing-monkey',
  'crawling-turtle',
  'slithering-snake',
  'flying-eagle',
  'swimming-duck',
  'jumping-frog',
  'walking-cow',
  'grazing-sheep',
  'roaming-lion',
  'walking-elephant',
  'flying-butterfly',
  'crawling-ant',
  'buzzing-bee',
  'spider-weaver',
  'cartoon-monster',
]);

const DRIVER_TECH_HISTORY_PREFIXES = [
  'th-steve-jobs',
  'th-steve-wozniak',
  'th-ronald-wayne',
  'th-mike-markkula',
  'th-paul-terrell',
  'th-john-sculley',
  'th-tim-cook',
  'th-john-ternus',
  'th-apple-engineers',
  'th-computer-engineers',
  'th-business-investors',
  'th-factory-workers',
  'th-office-employees',
  'th-students',
  'th-families',
  'th-business-owners',
  'th-customers',
  'th-woman-hammer',
  'th-office-workers-1984',
  'th-young-jobs-wozniak',
];

const CATALOG_BY_ID = new Map(MOTION_OBJECTS_CATALOG.map((o) => [o.id, o]));

/** Returns true if an objectId represents a drivable vehicle */
export function isVehicleObjectId(objectId: string): boolean {
  return VEHICLE_ID_SET.has(objectId);
}

/** Returns true if an objectId represents a Stickman or human character who can drive/ride a vehicle */
export function isDriverCharacterObjectId(objectId: string): boolean {
  if (isStickmanObjectId(objectId)) return true;
  if (NON_HUMAN_CHARACTER_IDS.has(objectId)) return false;
  const def = CATALOG_BY_ID.get(objectId);
  if (!def) return false;
  if (def.category === 'stickman_studio' || def.category === 'character_poses') {
    return true;
  }
  if (def.category === 'characters') {
    return true;
  }
  if (
    def.category === 'tech_history_pack' &&
    DRIVER_TECH_HISTORY_PREFIXES.some((prefix) => objectId.startsWith(prefix))
  ) {
    return true;
  }
  return false;
}

/** Returns exact driver seat coordinates & scale tailored to each vehicle's geometry */
export function getVehicleSeatProfile(vehicleObjectId: string): VehicleSeatProfile {
  // Open 2-wheelers & ride-on boards: full driver sits on top with no cabin clipping
  if (
    vehicleObjectId === 'bicycle' ||
    vehicleObjectId === 'bicycle-basket' ||
    vehicleObjectId === 'sport-bike' ||
    vehicleObjectId === 'delivery-motorcycle' ||
    vehicleObjectId === 'scooter' ||
    vehicleObjectId === 'electric-scooter'
  ) {
    return {
      offsetX: -6,
      offsetY: -34,
      driverScale: 0.62,
      clipLowerBody: false,
      clipBottomY: 60,
      rideStyle: 'open-bike',
    };
  }

  if (vehicleObjectId === 'skateboard' || vehicleObjectId === 'roller-skates') {
    return {
      offsetX: 0,
      offsetY: -44,
      driverScale: 0.72,
      clipLowerBody: false,
      clipBottomY: 60,
      rideStyle: 'open-bike',
    };
  }

  // Low-slung sports car
  if (vehicleObjectId === 'sports-car') {
    return {
      offsetX: 4,
      offsetY: -10,
      driverScale: 0.44,
      clipLowerBody: true,
      clipBottomY: 10,
      rideStyle: 'car-cabin',
    };
  }

  // Classic rounded car
  if (vehicleObjectId === 'classic-car') {
    return {
      offsetX: 2,
      offsetY: -16,
      driverScale: 0.46,
      clipLowerBody: true,
      clipBottomY: 12,
      rideStyle: 'car-cabin',
    };
  }

  // Standard sedans, taxis, police cars, SUVs, limousines, hatchbacks
  if (
    vehicleObjectId === 'car-sedan' ||
    vehicleObjectId === 'police-car' ||
    vehicleObjectId === 'taxi-car' ||
    vehicleObjectId === 'hatchback-car' ||
    vehicleObjectId === 'suv-car' ||
    vehicleObjectId === 'limousine'
  ) {
    return {
      offsetX: 4,
      offsetY: -15,
      driverScale: 0.47,
      clipLowerBody: true,
      clipBottomY: 12,
      rideStyle: 'car-cabin',
    };
  }

  // Front-cab trucks, buses, vans, rickshaws, tractors, trains
  if (
    vehicleObjectId === 'delivery-truck' ||
    vehicleObjectId === 'ambulance' ||
    vehicleObjectId === 'fire-truck' ||
    vehicleObjectId === 'school-bus' ||
    vehicleObjectId === 'city-bus' ||
    vehicleObjectId === 'mini-bus' ||
    vehicleObjectId === 'heavy-truck' ||
    vehicleObjectId === 'oil-tanker' ||
    vehicleObjectId === 'container-truck' ||
    vehicleObjectId === 'th-vw-van' ||
    vehicleObjectId === 'locomotive' ||
    vehicleObjectId === 'train-carriage' ||
    vehicleObjectId === 'metro-train'
  ) {
    return {
      offsetX: 28,
      offsetY: -16,
      driverScale: 0.42,
      clipLowerBody: true,
      clipBottomY: 12,
      rideStyle: 'truck-cab',
    };
  }

  if (
    vehicleObjectId === 'auto-rickshaw' ||
    vehicleObjectId === 'tractor' ||
    vehicleObjectId === 'bulldozer' ||
    vehicleObjectId === 'excavator' ||
    vehicleObjectId === 'crane-truck' ||
    vehicleObjectId === 'forklift'
  ) {
    return {
      offsetX: 6,
      offsetY: -22,
      driverScale: 0.46,
      clipLowerBody: true,
      clipBottomY: 16,
      rideStyle: 'truck-cab',
    };
  }

  // Helicopters, airplanes, hot-air balloon, rocket
  if (vehicleObjectId === 'helicopter') {
    return {
      offsetX: 16,
      offsetY: -6,
      driverScale: 0.4,
      clipLowerBody: true,
      clipBottomY: 10,
      rideStyle: 'cockpit',
    };
  }

  if (vehicleObjectId === 'hot-air-balloon') {
    return {
      offsetX: 0,
      offsetY: 36,
      driverScale: 0.34,
      clipLowerBody: true,
      clipBottomY: 14,
      rideStyle: 'cockpit',
    };
  }

  if (
    vehicleObjectId === 'airplane' ||
    vehicleObjectId === 'cargo-plane' ||
    vehicleObjectId === 'fighter-jet' ||
    vehicleObjectId === 'rocket' ||
    vehicleObjectId === 'parachute'
  ) {
    return {
      offsetX: 22,
      offsetY: -12,
      driverScale: 0.36,
      clipLowerBody: true,
      clipBottomY: 10,
      rideStyle: 'cockpit',
    };
  }

  // Boats, ships, jet-ski
  if (
    vehicleObjectId === 'rowing-boat' ||
    vehicleObjectId === 'speedboat' ||
    vehicleObjectId === 'jet-ski' ||
    vehicleObjectId === 'sailboat' ||
    vehicleObjectId === 'hovercraft'
  ) {
    return {
      offsetX: -2,
      offsetY: -22,
      driverScale: 0.5,
      clipLowerBody: vehicleObjectId !== 'jet-ski',
      clipBottomY: 14,
      rideStyle: 'boat-helm',
    };
  }

  // Fallback general cabin profile
  return {
    offsetX: 4,
    offsetY: -14,
    driverScale: 0.46,
    clipLowerBody: true,
    clipBottomY: 12,
    rideStyle: 'car-cabin',
  };
}

/** Builds a ready-to-use VehicleMountLink for pairing a driver onto a vehicle */
export function createDefaultVehicleMount(
  vehicle: CanvasSceneItem
): VehicleMountLink {
  const profile = getVehicleSeatProfile(vehicle.objectId);
  return {
    vehicleInstanceId: vehicle.instanceId,
    offsetX: profile.offsetX,
    offsetY: profile.offsetY,
    driverScale: profile.driverScale,
    clipLowerBody: profile.clipLowerBody,
  };
}

export interface VehicleTransformSnapshot {
  drawX: number;
  drawY: number;
  scaleX: number;
  scaleY: number;
  totalRotationDeg: number;
  flipX: boolean;
  alpha: number;
  intrinsicTime: number;
  isWithinTimestamp: boolean;
}

/**
 * Computes the exact stage transform of a mounted driver locked smoothly to its vehicle's
 * live position, rotation, flip direction, and bounce/cruise transform.
 */
export function computeMountedDriverTransform(
  vehicle: CanvasSceneItem,
  vehicleTf: VehicleTransformSnapshot,
  mount: VehicleMountLink
) {
  const profile = getVehicleSeatProfile(vehicle.objectId);
  const localX = (mount.offsetX ?? profile.offsetX) * (vehicleTf.flipX ? -1 : 1);
  const localY = mount.offsetY ?? profile.offsetY;
  const relScale = mount.driverScale ?? profile.driverScale;

  // Match the vehicle's subtle chassis suspension bounce so driver rides WITH the cabin
  const vehicleBounce =
    profile.rideStyle === 'car-cabin' || profile.rideStyle === 'truck-cab'
      ? Math.sin(vehicleTf.intrinsicTime * 12) * 1.4
      : 0;

  const sx = localX * vehicleTf.scaleX;
  const sy = (localY + vehicleBounce) * vehicleTf.scaleY;

  const rad = (vehicleTf.totalRotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  return {
    drawX: vehicleTf.drawX + sx * cos - sy * sin,
    drawY: vehicleTf.drawY + sx * sin + sy * cos,
    scaleX: vehicleTf.scaleX * relScale,
    scaleY: vehicleTf.scaleY * relScale,
    totalRotationDeg: vehicleTf.totalRotationDeg,
    flipX: vehicleTf.flipX,
    alpha: vehicleTf.alpha,
    intrinsicTime: vehicleTf.intrinsicTime,
    isWithinTimestamp: vehicleTf.isWithinTimestamp,
    clipLowerBody: mount.clipLowerBody ?? profile.clipLowerBody,
    clipBottomY: profile.clipBottomY,
  };
}
