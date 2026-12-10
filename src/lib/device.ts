// Device details the mobile app can send with login / register (all optional).
export type DeviceInfo = {
  appVersion?: string
  deviceBrand?: string
  deviceManufacturer?: string
  deviceOs?: string
  deviceModel?: string
  deviceVersion?: string
  deviceSdkVersion?: string
}

// request key (as the app sends it) -> field name stored on the user
const KEYS: Record<string, keyof DeviceInfo> = {
  app_version: 'appVersion',
  device_brand: 'deviceBrand',
  device_manufacturer: 'deviceManufacturer',
  device_os: 'deviceOs',
  device_model: 'deviceModel',
  device_version: 'deviceVersion',
  device_sdk_version: 'deviceSdkVersion',
}

export function parseDevice(body: Record<string, unknown> | null): DeviceInfo {
  const out: DeviceInfo = {}
  for (const [snake, camel] of Object.entries(KEYS)) {
    const v = body?.[snake] ?? body?.[camel]
    if (typeof v === 'string' && v.trim()) out[camel] = v.trim().slice(0, 100)
  }
  return out
}

export const hasDevice = (d: DeviceInfo) => Object.keys(d).length > 0
