import { withBase } from '../lib/asset'

export const trueFormPath = '/works/true-form'

export const tfImage = (name: string) => withBase(`images/true-form/${name}.webp`)
export const tfFilm = withBase('videos/true-form-film.mp4')
export const tfModel = withBase('models/true-form.glb')
export const tfDraco = withBase('draco/')
export const tfSource = withBase('downloads/cgi-studies/true-form-source.zip')

export const trueForm = {
  name: 'TRUE FORM',
  title: 'One body. Every light.',
  description:
    'One vehicle asset carried from a studio campaign and a keynote-style film to studio details, four lighting conditions, AI-generated locations and a real-time configurator. The geometry is rendered every time and never redrawn by a model, except in one labeled LoRA test that measures what happens when it is.',
  cardDescription: 'Automotive studio campaign, film, four lighting conditions, AI-generated locations and a measured LoRA test, all from one locked 3D car.',
  alt: 'Ember red concept coupe in a dark studio, front three-quarter view with a glossy floor reflection.',
}

export const shots = [
  { id: 's1', time: '00:00', length: '3 s', title: 'Light sweep', lens: '55 mm', note: 'One specular-only strip light travels the length of the car, so its reflection draws the profile. A dim rim light holds the silhouette.' },
  { id: 's2', time: '00:03', length: '3 s', title: 'Ignition', lens: '100 mm / f2.8', note: 'A slow push-in on the headlamp. The emission is keyed from off to on over ten frames.' },
  { id: 's3', time: '00:06', length: '3 s', title: 'Wheel crawl', lens: '65 mm / f4', note: 'The camera slides past the front wheel while a low highlight moves across the spokes.' },
  { id: 's4', time: '00:09', length: '4 s', title: 'Hero orbit', lens: '45 mm', note: 'A 14° orbit and crane-up while the studio rig fades up, the overhead softbox last.' },
]

export const details = [
  { id: 'headlight', title: 'Headlamp signature', caption: '100 mm / f4. Low, nearly straight-on camera at bumper height. Lamp emission is set low so the lens element still reads.' },
  { id: 'wheel', title: 'Wheel and brake', caption: '60 mm / f5.6. Machined rim face against a dark inner barrel; low-specular rubber keeps the tire black under the softbox.' },
  { id: 'flank', title: 'Body line', caption: '40 mm, camera at sill height. A single long strip light draws the shoulder line along the door.' },
  { id: 'rear', title: 'Tail lamp', caption: '70 mm / f5.6. The brake light bar is lit; the rear rim light separates the deck from the black studio.' },
]

export const conditions = [
  { id: 'dawn', label: 'Dawn', spec: 'Sun 3.5° / backlit, warm', note: 'Sun just above the range, behind the car. Long shadows run toward the camera.' },
  { id: 'noon', label: 'High noon', spec: 'Sun 62° / hard, neutral', note: 'Short, hard shadows and a bright salt crust. A test of whether the paint holds its color.' },
  { id: 'overcast', label: 'Overcast, wet', spec: 'Diffuse sky / wet ground', note: 'No direct sun. Rain-wet crust with procedural puddles mirrors the car.' },
  { id: 'bluehour', label: 'Blue hour', spec: 'Sun −4.5° / lamps on', note: 'Twilight sky, headlamps and brake bar lit, two spot lamps for the road throw.' },
] as const

export const finishes = [
  { id: 'ember-red', label: 'Ember Red', hex: '#7a1612', spec: 'Metallic 0.50 / Rough 0.34 / Coat 1.0 / Flake 0.13' },
  { id: 'liquid-silver', label: 'Liquid Silver', hex: '#b6b8ba', spec: 'Metallic 0.95 / Rough 0.24 / Coat 1.0 / Flake 0.07' },
  { id: 'glacier-white', label: 'Glacier White', hex: '#e6e5e0', spec: 'Solid / Rough 0.30 / Coat 1.0' },
  { id: 'abyss-blue', label: 'Abyss Blue', hex: '#0f2a52', spec: 'Metallic 0.70 / Rough 0.34 / Coat 1.0 / Flake 0.14' },
  { id: 'satin-graphite', label: 'Satin Graphite', hex: '#33363a', spec: 'Metallic 0.35 / Rough 0.50 / No coat' },
  { id: 'obsidian', label: 'Obsidian', hex: '#121214', spec: 'Metallic 0.30 / Rough 0.30 / Coat 1.0 / Flake 0.08' },
] as const

export type FinishId = (typeof finishes)[number]['id']

export const pipeline = [
  { id: 'clay', label: 'Clay', title: 'Geometry, lit', text: 'The vehicle in neutral clay under the golden-hour sun and sky. Form and light, no material.' },
  { id: 'depth', label: 'Depth', title: 'Distance from camera', text: 'View distance mapped across the car’s own near and far range. It records the camera and scale the plate has to match.' },
  { id: 'normal', label: 'Normal', title: 'Surface direction', text: 'Camera-space normals. Useful for relighting and as a control map; here it documents the surface.' },
  { id: 'mask', label: 'Mask', title: 'The protected region', text: 'The car’s silhouette. The fill mask is its inverse, grown 3 px into the silhouette so the plate meets the edge. The composite puts the original car pixels back on top.' },
  { id: 'render', label: 'Render', title: 'Cycles beauty', text: 'The finished car on a transparent film. Its pixels go into the final image unchanged. A second pass with the sun off gives a soft contact shadow.' },
  { id: 'plate', label: 'AI plate', title: 'Generated environment', text: 'FLUX.1 Fill output, with the car region greyed out because whatever the model returns there is discarded. Each prompt asks for a low sun behind the car and a cast shadow, but it says slightly left while the render’s light is slightly right. The plates follow loosely: the coast sun sits well to the left.' },
  { id: 'final', label: 'Composite', title: 'Render over plate', text: 'Plate, then the contact shadow, then the original car pixels on top.' },
] as const

export type PipelineId = (typeof pipeline)[number]['id']

export const plates = [
  { id: 'coast', label: 'Coastal road' },
  { id: 'plaza', label: 'Concrete plaza' },
] as const

export type PlateId = (typeof plates)[number]['id']

/** From geometry-check.json: fully covered car pixels (mask = 255) in each final PNG vs. the Cycles render. */
export const geometryCheck = { carPixels: 156450, changedPixels: 0 }

export const review = [
  {
    id: 'reflection', image: 'review-reflection', width: 800, height: 352, title: 'Rejected: desert, seed 31',
    alt: 'Rejected desert take: below the rendered car, the model painted a mirror image of it onto a wet road.',
    text: 'The model made the road wet and painted a mirror image of the car into it: a second car that was never rendered. The take was pulled from the page. A dry-road prompt would be the next thing to try; the location was dropped instead.',
  },
  {
    id: 'wing', image: 'review-wing', width: 800, height: 480, title: 'Rejected: plaza, seeds 77–79',
    alt: 'Rejected plaza take: a rear wing generated just behind the car’s real rear deck.',
    text: 'On a plain plaza the model kept “finishing” the car with a rear wing just outside the mask. The mask protects the body but not the air around it, so review has to catch this. The prompt was rewritten to put a wall behind the deck.',
  },
  {
    id: 'text', image: 'review-text', width: 1040, height: 240, title: 'Retouched: plaza, seed 80',
    alt: 'Before and after: garbled generated text on the concrete ground, then the same ground with the text painted out.',
    text: 'The chosen take wrote garbled caption text into the ground. A second fill, limited to a 400 × 55 px box, painted it out. Every pixel outside the box is kept.',
  },
]
