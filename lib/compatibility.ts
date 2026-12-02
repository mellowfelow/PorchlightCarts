import { PRODUCTS, type Product } from './products';

export type CompatibilityStatus = 'compatible' | 'conditional' | 'incompatible';

export interface CartPlatformProfile {
  id: string;
  label: string;
  brand: string;
  source: 'catalog' | 'existing-owner';
  productId?: string;
  drivetrain: 'Electric (Lithium)' | 'Electric (Lead-Acid)' | 'Gas (EFI)';
  voltageSystem: '48V' | '51.2V' | '56.7V ELiTE' | '12V Starter (Gas)';
  factoryLifted: boolean;
  passengers: 2 | 4 | 6;
  roofLengthIn: 54 | 80 | 112;
  chassisFamily: string;
  has12VReducer: boolean;
}

export interface AccessoryFitmentResult {
  accessory: Product;
  status: CompatibilityStatus;
  verdictLabel: string;
  summary: string;
  technicalNotes: string;
  checks: { label: string; ok: boolean; detail: string }[];
}

/**
 * Technical platform profiles for every Porchlight Cart in the catalog.
 */
export const CATALOG_CART_PROFILES: CartPlatformProfile[] = [
  {
    id: 'plc-icon-i40l',
    label: 'ICON i40L Lifted 4-Passenger Lithium',
    brand: 'ICON EV',
    source: 'catalog',
    productId: 'plc-icon-i40l',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '51.2V',
    factoryLifted: true,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'ICON i40L (48V/51.2V Toyota AC)',
    has12VReducer: true,
  },
  {
    id: 'plc-evolution-d5-maverick-6',
    label: 'Evolution D5 Ranger 6-Passenger LSV',
    brand: 'Evolution Electric Vehicles',
    source: 'catalog',
    productId: 'plc-evolution-d5-maverick-6',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 6,
    roofLengthIn: 112,
    chassisFamily: 'Evolution D5 Extended 6P',
    has12VReducer: true,
  },
  {
    id: 'plc-clubcar-onward-4p',
    label: 'Club Car Onward 4-Passenger HP Lithium',
    brand: 'Club Car',
    source: 'catalog',
    productId: 'plc-clubcar-onward-4p',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'Club Car AlumiCore (Precedent / Onward)',
    has12VReducer: true,
  },
  {
    id: 'plc-ezgo-liberty-lsv',
    label: 'E-Z-GO Liberty LSV 4-Forward-Facing',
    brand: 'E-Z-GO',
    source: 'catalog',
    productId: 'plc-ezgo-liberty-lsv',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '56.7V ELiTE',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'E-Z-GO Liberty (Samsung SDI ELiTE)',
    has12VReducer: true,
  },
  {
    id: 'plc-yamaha-drive2-quietech',
    label: 'Yamaha Drive2 QuieTech EFI 2-Passenger',
    brand: 'Yamaha Golf-Car',
    source: 'catalog',
    productId: 'plc-yamaha-drive2-quietech',
    drivetrain: 'Gas (EFI)',
    voltageSystem: '12V Starter (Gas)',
    factoryLifted: false,
    passengers: 2,
    roofLengthIn: 54,
    chassisFamily: 'Yamaha Drive2 IRS',
    has12VReducer: true,
  },
  {
    id: 'plc-icon-i60l-lifted',
    label: 'ICON i60L Lifted 6-Passenger Trail Edition',
    brand: 'ICON EV',
    source: 'catalog',
    productId: 'plc-icon-i60l-lifted',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '51.2V',
    factoryLifted: true,
    passengers: 6,
    roofLengthIn: 112,
    chassisFamily: 'ICON i60L Extended 6P',
    has12VReducer: true,
  },
  {
    id: 'plc-evolution-classic4',
    label: 'Evolution Classic 4 Plus Lithium',
    brand: 'Evolution Electric Vehicles',
    source: 'catalog',
    productId: 'plc-evolution-classic4',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'Evolution Classic 4 (48V AC)',
    has12VReducer: true,
  },
  {
    id: 'plc-yamaha-concierge4',
    label: 'Yamaha Drive2 Concierge 4 EFI Gas',
    brand: 'Yamaha Golf-Car',
    source: 'catalog',
    productId: 'plc-yamaha-concierge4',
    drivetrain: 'Gas (EFI)',
    voltageSystem: '12V Starter (Gas)',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'Yamaha Drive2 Extended 4P IRS',
    has12VReducer: true,
  },
];

/**
 * Common existing owner golf cart platforms so shoppers upgrading a cart they already own
 * can check battery, lift kit, and enclosure compatibility before ordering accessories.
 */
export const EXISTING_OWNER_PLATFORMS: CartPlatformProfile[] = [
  {
    id: 'own-clubcar-precedent-48v',
    label: 'Club Car Precedent / Tempo / Onward (48V Lead-Acid)',
    brand: 'Club Car',
    source: 'existing-owner',
    drivetrain: 'Electric (Lead-Acid)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'Club Car AlumiCore (2004–Present)',
    has12VReducer: false,
  },
  {
    id: 'own-ezgo-rxv-txt-48v',
    label: 'E-Z-GO TXT / RXV (48V Lead-Acid)',
    brand: 'E-Z-GO',
    source: 'existing-owner',
    drivetrain: 'Electric (Lead-Acid)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'E-Z-GO TXT / RXV 48V',
    has12VReducer: false,
  },
  {
    id: 'own-yamaha-drive2-48v',
    label: 'Yamaha Drive / Drive2 (48V Electric)',
    brand: 'Yamaha Golf-Car',
    source: 'existing-owner',
    drivetrain: 'Electric (Lead-Acid)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'Yamaha G29 / Drive2 48V',
    has12VReducer: false,
  },
  {
    id: 'own-yamaha-drive2-2p-gas',
    label: 'Yamaha Drive2 2-Passenger (Gas EFI)',
    brand: 'Yamaha Golf-Car',
    source: 'existing-owner',
    drivetrain: 'Gas (EFI)',
    voltageSystem: '12V Starter (Gas)',
    factoryLifted: false,
    passengers: 2,
    roofLengthIn: 54,
    chassisFamily: 'Yamaha Drive2 2P',
    has12VReducer: true,
  },
  {
    id: 'own-ezgo-elite-56v',
    label: 'E-Z-GO ELiTE Samsung SDI (56.7V Lithium)',
    brand: 'E-Z-GO',
    source: 'existing-owner',
    drivetrain: 'Electric (Lithium)',
    voltageSystem: '56.7V ELiTE',
    factoryLifted: false,
    passengers: 4,
    roofLengthIn: 80,
    chassisFamily: 'E-Z-GO ELiTE Proprietary BMS',
    has12VReducer: true,
  },
  {
    id: 'own-6p-limo-48v',
    label: '6-Passenger Stretched Electric Cart (48V)',
    brand: 'ICON / Evolution / Club Car',
    source: 'existing-owner',
    drivetrain: 'Electric (Lead-Acid)',
    voltageSystem: '48V',
    factoryLifted: false,
    passengers: 6,
    roofLengthIn: 112,
    chassisFamily: 'Extended 6-Seater (112" Top)',
    has12VReducer: false,
  },
];

export const ALL_PLATFORMS: CartPlatformProfile[] = [
  ...CATALOG_CART_PROFILES,
  ...EXISTING_OWNER_PLATFORMS,
];

export function getProfileForProductId(productId: string): CartPlatformProfile | undefined {
  return CATALOG_CART_PROFILES.find((p) => p.productId === productId || p.id === productId);
}

/**
 * Evaluates compatibility of all Porchlight accessory kits against a target cart platform.
 */
export function evaluateAccessoriesForPlatform(
  profile: CartPlatformProfile
): AccessoryFitmentResult[] {
  const accessories = PRODUCTS.filter((p) => p.specs.drivetrain === 'Accessory');

  return accessories.map((acc) => {
    // 1. 48V 105Ah LiFePO4 Lithium Conversion Kit
    if (acc.id === 'plc-acc-lithium-105') {
      if (profile.drivetrain === 'Gas (EFI)') {
        return {
          accessory: acc,
          status: 'incompatible',
          verdictLabel: 'Not Compatible (Gas Engine)',
          summary: 'For 48V electric golf carts only — gas EFI carts use a 12V starter battery.',
          technicalNotes:
            'Your cart runs a 357cc fuel-injected gasoline engine with a standard 12V starting battery. A 51.2V traction lithium pack cannot be installed in a gas powertrain.',
          checks: [
            { label: 'Drivetrain', ok: false, detail: 'Gas EFI (requires 48V Electric)' },
            { label: 'Voltage Bus', ok: false, detail: '12V starter system vs 51.2V pack' },
            { label: '12V Reducer Included', ok: false, detail: 'Not applicable to gas carts' },
          ],
        };
      }

      if (profile.voltageSystem === '56.7V ELiTE') {
        return {
          accessory: acc,
          status: 'incompatible',
          verdictLabel: 'Not Compatible (56.7V ELiTE BMS)',
          summary: 'E-Z-GO ELiTE uses a proprietary 56.7V Samsung SDI BMS architecture.',
          technicalNotes:
            'E-Z-GO ELiTE controllers communicate over CAN-bus with the factory 56.7V Samsung SDI pack and carry an 8-year factory battery warranty. Do not swap with an aftermarket 51.2V kit.',
          checks: [
            { label: 'Voltage Bus', ok: false, detail: '56.7V proprietary vs 51.2V LiFePO4' },
            { label: 'Controller CAN-Bus', ok: false, detail: 'Factory Samsung SDI BMS handshake required' },
            { label: 'Factory Pack Status', ok: true, detail: 'Already equipped with 8-yr ELiTE Lithium' },
          ],
        };
      }

      if (profile.drivetrain === 'Electric (Lithium)') {
        return {
          accessory: acc,
          status: 'conditional',
          verdictLabel: 'Compatible (Already Factory Lithium)',
          summary: 'Matches 48V/51.2V electrical architecture — only needed as a future replacement pack.',
          technicalNotes:
            'This cart ships from the factory with a maintenance-free lithium pack already installed. Keep this kit in mind only if replacing an aging pack after warranty or upgrading an older 48V lead-acid cart.',
          checks: [
            { label: 'Voltage Bus', ok: true, detail: `${profile.voltageSystem} compatible (51.2V nominal)` },
            { label: 'Tray Footprint', ok: true, detail: '18.1" × 13.2" single steel enclosure' },
            { label: 'Factory Battery', ok: true, detail: 'Factory lithium already included on new unit' },
          ],
        };
      }

      // 48V Lead-Acid Electric — ideal drop-in upgrade!
      return {
        accessory: acc,
        status: 'compatible',
        verdictLabel: 'Direct Drop-In Upgrade',
        summary: 'Ideal 48V lead-acid to LiFePO4 conversion — cuts 280+ lbs with charger & 12V reducer included.',
        technicalNotes:
          'Directly replaces six 8V or four 12V lead-acid batteries in your 48V battery bay. Includes 15A waterproof smart charger, hold-down brackets, digital dash SOC meter, and 48V→12V voltage reducer.',
        checks: [
          { label: 'Voltage Match', ok: true, detail: '48V system → 51.2V LiFePO4 drop-in' },
          { label: 'Included 12V Reducer', ok: true, detail: 'Protects lights & accessories' },
          { label: 'Smart BMS & Charger', ok: true, detail: '200A BMS + 15A onboard charger included' },
        ],
      };
    }

    // 2. 6" Double A-Arm Lift & 14" All-Terrain Wheel Kit
    if (acc.id === 'plc-acc-lift-wheel') {
      if (profile.factoryLifted) {
        return {
          accessory: acc,
          status: 'conditional',
          verdictLabel: 'Already Factory Lifted 6"',
          summary: 'This cart already comes factory-lifted with 14" all-terrain wheels — lift kit not needed.',
          technicalNotes:
            'Factory lifted ICON i40L and i60L models already feature a 6-inch suspension lift and 23" all-terrain tires. Contact our desk if you only want alternate 14" wheel finishes.',
          checks: [
            { label: 'Factory Lift Height', ok: false, detail: 'Already equipped with 6" factory lift' },
            { label: 'Tire Size', ok: true, detail: 'Already fitted with 14" alloy wheels' },
            { label: 'Bolt-On Needed', ok: false, detail: 'Redundant on factory-lifted trims' },
          ],
        };
      }

      if (profile.brand === 'Evolution Electric Vehicles' || profile.id === 'plc-ezgo-liberty-lsv') {
        return {
          accessory: acc,
          status: 'conditional',
          verdictLabel: 'Verify Chassis / LSV Clearance',
          summary: 'Double-wishbone & LSV trims require chassis-specific brackets and speedometer recalibration.',
          technicalNotes:
            'Evolution D5/Classic and E-Z-GO Liberty LSV frames use specialized front suspension geometry and FMVSS 500 lighting heights. Specify your exact VIN/year at checkout so our shop confirms bracket fitment before shipping.',
          checks: [
            { label: 'Wheel Lug Pattern', ok: true, detail: '4×4" standard golf cart hub bolt pattern' },
            { label: 'Front Geometry', ok: false, detail: 'Model-specific A-arm bracket verification required' },
            { label: 'DOT Tire Rating', ok: true, detail: '23×10-14 DOT street/trail rated' },
          ],
        };
      }

      return {
        accessory: acc,
        status: 'compatible',
        verdictLabel: 'Direct Bolt-On Fit',
        summary: 'No cutting or welding — bolts directly onto Club Car, E-Z-GO TXT/RXV, or Yamaha Drive2 frames.',
        technicalNotes:
          'Includes model-matched powder-coated double A-arm front lift, rear leaf/coil risers, and four pre-mounted 14×7 alloy wheels with 23" DOT all-terrain tires. Note your cart model in checkout notes.',
        checks: [
          { label: 'Chassis Fitment', ok: true, detail: `${profile.chassisFamily} bolt-on hardware` },
          { label: 'Wheel & Tire Clearance', ok: true, detail: 'Clears 23" all-terrain tires cleanly' },
          { label: 'DOT Street Rating', ok: true, detail: 'DOT-approved all-terrain radial tread' },
        ],
      };
    }

    // 3. All-Weather 4-Passenger Enclosure & Bluetooth Soundbar
    if (acc.id === 'plc-acc-enclosure-audio') {
      if (profile.roofLengthIn === 80) {
        return {
          accessory: acc,
          status: 'compatible',
          verdictLabel: 'Direct Fit (80" 4-Pass Top)',
          summary: 'Fits standard 80" extended 4-passenger canopies; includes 12V soundbar wiring harness.',
          technicalNotes: profile.has12VReducer
            ? 'Your cart has factory 12V auxiliary power and an 80" 4-passenger canopy. Both the 300D zippered enclosure and 28" IP66 Bluetooth soundbar install directly.'
            : 'Fits your 80" 4-passenger top directly. On 48V lead-acid carts without a 12V reducer, pair with a 48V→12V converter (or our Lithium Conversion Kit which includes one) so the soundbar draws balanced voltage.',
          checks: [
            { label: 'Roof Canopy Fit', ok: true, detail: '80" extended 4-passenger top match' },
            { label: 'Soundbar Clamps', ok: true, detail: 'Universal roof-rail mount brackets' },
            {
              label: '12V Audio Power',
              ok: profile.has12VReducer,
              detail: profile.has12VReducer
                ? 'Factory 12V auxiliary feed ready'
                : 'Needs 12V voltage reducer on 48V lead-acid',
            },
          ],
        };
      }

      if (profile.roofLengthIn === 112) {
        return {
          accessory: acc,
          status: 'conditional',
          verdictLabel: 'Soundbar Fits · Enclosure Needs 6-Pass',
          summary: 'The 28" marine soundbar fits universally, but the included 80" enclosure is too short for a 6-seater.',
          technicalNotes:
            'Six-passenger carts use a 112"–120" extended canopy. The 28" IP66 Bluetooth soundbar mounts directly to your roof struts, while the enclosure requires our 6-passenger track cut — message our desk on WhatsApp to swap the canvas size at order time.',
          checks: [
            { label: 'Soundbar Fitment', ok: true, detail: '28" IP66 soundbar + 12V harness fits' },
            { label: 'Roof Canopy Length', ok: false, detail: '112" 6-passenger top vs 80" 4P canvas' },
            { label: 'Custom Canvas Swap', ok: true, detail: 'Available via sales desk note at checkout' },
          ],
        };
      }

      // 2-Passenger 54" Short Top
      return {
        accessory: acc,
        status: 'conditional',
        verdictLabel: 'Soundbar Fits · Enclosure Needs 2-Pass',
        summary: 'Soundbar mounts cleanly on 2-passenger tops, but the 80" enclosure is sized for 4-passenger roofs.',
        technicalNotes:
          '2-passenger course carts like the Yamaha Drive2 2P have a 54"–58" standard roof. The 28" Bluetooth soundbar hooks right to your 12V starter battery; request our 2-passenger enclosure cut in order notes or via WhatsApp.',
        checks: [
          { label: 'Soundbar & 12V Power', ok: true, detail: 'Direct 12V connection & roof clamps' },
          { label: 'Roof Canopy Length', ok: false, detail: '54" 2-passenger top vs 80" 4P canvas' },
          { label: '2-Pass Canvas Option', ok: true, detail: 'Available on request via dispatch desk' },
        ],
      };
    }

    return {
      accessory: acc,
      status: 'conditional',
      verdictLabel: 'Contact Desk to Verify',
      summary: 'Verify exact cart year and serial number at checkout.',
      technicalNotes: 'Our technical team verifies accessory fitment prior to shipment.',
      checks: [{ label: 'Model Verification', ok: true, detail: 'Verified pre-dispatch' }],
    };
  });
}

/**
 * Compact 1-line fitment badge summary for the Side-by-Side Comparison table rows.
 */
export function getCompactFitmentSummary(productId: string, accessoryId: string): {
  status: CompatibilityStatus;
  shortLabel: string;
} {
  const profile = getProfileForProductId(productId);
  if (!profile) return { status: 'conditional', shortLabel: 'Verify' };
  const results = evaluateAccessoriesForPlatform(profile);
  const hit = results.find((r) => r.accessory.id === accessoryId);
  if (!hit) return { status: 'conditional', shortLabel: 'Verify' };
  return { status: hit.status, shortLabel: hit.verdictLabel };
}
