/** Dev Town's own palette: warm, saturated handheld-era colours. */
export const C = {
  outline: "#181820",

  grass: "#8ccf66",
  grassLight: "#a4dd7e",
  grassDark: "#76bb54",
  grassTuft: "#5a9e44",
  grassShadow: "#6aa94e",

  path: "#e8d4a2",
  pathLight: "#f4e6c0",
  pathDark: "#d4ba84",
  pathEdge: "#c09e66",

  water: "#5ab2ee",
  waterLight: "#8ed2fa",
  waterDark: "#3f94d6",
  foam: "#ffffff",
  foamShade: "#cfeeff",

  flowerRed: "#e8474c",
  flowerWhite: "#ffffff",
  flowerCentre: "#f8d548",

  leaf: "#3f9a4c",
  leafLight: "#6cc060",
  leafDark: "#2c7640",
  pine: "#2f8a52",
  pineLight: "#58b06a",
  pineDark: "#1f6a3e",
  trunk: "#8a5a2e",
  trunkDark: "#62401f",

  wood: "#c8925a",
  woodDark: "#9a6a3a",
  woodLight: "#e0b07a",

  fence: "#ffffff",
  fenceShade: "#d6cebe",

  mat: "#d8493a",
  matLight: "#f3925c",

  skin: "#f6c89a",
  skinShade: "#dca27a",
  eye: "#202028",
} as const;

export const ROOFS = {
  red: { base: "#de4a42", light: "#f27a6a", dark: "#a8322e" },
  blue: { base: "#4a7ad8", light: "#7ea6f2", dark: "#2f56a8" },
  green: { base: "#4ea45e", light: "#80c888", dark: "#357a44" },
  orange: { base: "#e6863a", light: "#f8b070", dark: "#b0602a" },
  teal: { base: "#2fa39a", light: "#62cbc0", dark: "#1f7a73" },
} as const;

export type Look = {
  hair: string;
  skin: string;
  shirt: string;
  shirtShade: string;
  pants: string;
  shoes: string;
  extra?: "glasses" | "coat" | "cap" | "bun";
  extraColor?: string;
  /** The adventurer's outfit, worn over the rest: cap, open vest, fingerless gloves and a pack. */
  gear?: Gear;
};

export type Gear = {
  cap: string;
  brim: string;
  vest: string;
  vestShade: string;
  gloves: string;
  cuff: string;
  pack: string;
  packFlap: string;
};

export const LOOKS = {
  player: {
    hair: "#2a2430",
    skin: C.skin,
    shirt: "#f3efe4",
    shirtShade: "#d6cfbd",
    pants: "#34405e",
    shoes: "#e2483a",
    extra: "glasses",
    extraColor: "#3a3a48",
    gear: {
      cap: "#2fa8a0",
      brim: "#24304f",
      vest: "#ef8a3a",
      vestShade: "#c96a22",
      gloves: "#2a2430",
      cuff: "#2fa8a0",
      pack: "#f2c14e",
      packFlap: "#c9982c",
    },
  },
  professor: {
    hair: "#c9c9d2",
    skin: C.skin,
    shirt: "#7a5ab8",
    shirtShade: "#5c4290",
    pants: "#5a4a3a",
    shoes: "#3a2a20",
    extra: "coat",
    extraColor: "#f6f6f8",
  },
  recruiter: {
    hair: "#7a4a2a",
    skin: "#e8b48a",
    shirt: "#b8487a",
    shirtShade: "#8e325c",
    pants: "#2e2e3e",
    shoes: "#2a2028",
    extra: "bun",
  },
  bughunter: {
    hair: "#5a3a22",
    skin: C.skin,
    shirt: "#f0a030",
    shirtShade: "#c87c1c",
    pants: "#4a6a3a",
    shoes: "#5a3a22",
    extra: "cap",
    extraColor: "#3e9a4a",
  },
  leader: {
    hair: "#3a2a5a",
    skin: "#d9a074",
    shirt: "#24304f",
    shirtShade: "#1a2340",
    pants: "#2a2430",
    shoes: "#c9982c",
    extra: "coat",
    extraColor: "#2fa8a0",
  },
} as const satisfies Record<string, Look>;

export type LookId = keyof typeof LOOKS;
